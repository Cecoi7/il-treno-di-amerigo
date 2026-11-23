#include "Mondo/ChunkCitta.h"

#include "Components/HierarchicalInstancedStaticMeshComponent.h"
#include "Materials/MaterialInterface.h"
#include "UObject/ConstructorHelpers.h"

AChunkCitta::AChunkCitta()
{
	PrimaryActorTick.bCanEverTick = false; // un pezzo di città non pensa: sta lì
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Radice"));
	RootComponent->SetMobility(EComponentMobility::Static);

	Grandi = Gruppo(TEXT("Grandi"), true, true);
	Dettagli = Gruppo(TEXT("Dettagli"), true, true);
	Luci = Gruppo(TEXT("Luci"), false, false);
}

UHierarchicalInstancedStaticMeshComponent* AChunkCitta::Gruppo(const TCHAR* Nome, bool bCollisione, bool bOmbre)
{
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cubo(TEXT("/Engine/BasicShapes/Cube.Cube"));

	UHierarchicalInstancedStaticMeshComponent* H = CreateDefaultSubobject<UHierarchicalInstancedStaticMeshComponent>(Nome);
	H->SetupAttachment(RootComponent);
	H->SetMobility(EComponentMobility::Static);
	H->SetStaticMesh(Cubo.Object);
	H->NumCustomDataFloats = 3;                 // il colore di ogni scatola: rosso, verde, blu
	H->SetCastShadow(bOmbre);
	H->SetCollisionEnabled(bCollisione ? ECollisionEnabled::QueryAndPhysics : ECollisionEnabled::NoCollision);
	H->SetCollisionProfileName(bCollisione ? UCollisionProfile::BlockAll_ProfileName : UCollisionProfile::NoCollision_ProfileName);
	H->bAffectDistanceFieldLighting = false;    // niente campi di distanza (decisione del QA)
	return H;
}

void AChunkCitta::Riempi(int32 Gruppo_, const TArray<FTransform>& Scatole, const TArray<FLinearColor>& Colori)
{
	UHierarchicalInstancedStaticMeshComponent* H = Gruppo_ == 0 ? Grandi : Gruppo_ == 1 ? Dettagli : Luci;
	if (!H || Scatole.Num() != Colori.Num()) return;
	// il materiale si carica qui e non nel costruttore: la prima volta che si compila il gioco
	// i materiali non esistono ancora (li crea lo script prepara_progetto.py)
	if (UMaterialInterface* M = LoadObject<UMaterialInterface>(nullptr, H == Luci ? TEXT("/Game/Materiali/M_Luci.M_Luci") : TEXT("/Game/Materiali/M_Mondo.M_Mondo")))
		H->SetMaterial(0, M);
	// lo script lavora in metri (più facile da leggere); Unreal in centimetri e il cubo è da 100 cm
	TArray<FTransform> InCm;
	InCm.Reserve(Scatole.Num());
	for (const FTransform& T : Scatole)
		InCm.Add(FTransform(T.GetRotation(), T.GetLocation() * 100.f, T.GetScale3D()));
	const int32 Primo = H->GetInstanceCount();
	H->AddInstances(InCm, false, true);
	for (int32 i = 0; i < Colori.Num(); i++)
	{
		const FLinearColor& C = Colori[i];
		H->SetCustomData(Primo + i, { C.R, C.G, C.B }, i == Colori.Num() - 1);
	}
	if (H == Dettagli)
	{
		// i dettagli spariscono da lontano, con una dissolvenza che non si nota
		H->SetCullDistances(FMath::RoundToInt(DistanzaDettagli * 80.f), FMath::RoundToInt(DistanzaDettagli * 100.f));
	}
}

void AChunkCitta::Svuota()
{
	Grandi->ClearInstances();
	Dettagli->ClearInstances();
	Luci->ClearInstances();
}
