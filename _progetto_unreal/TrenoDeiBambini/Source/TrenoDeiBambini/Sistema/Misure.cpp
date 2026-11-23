#include "Sistema/Misure.h"

#include "GameFramework/Character.h"
#include "GameFramework/GameUserSettings.h"
#include "HAL/PlatformMemory.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

AMisure::AMisure()
{
	PrimaryActorTick.bCanEverTick = true;
}

void AMisure::BeginPlay()
{
	Super::BeginPlay();
	AvvioMondo = FPlatformTime::Seconds() - GStartTime; // secondi dall'avvio del programma alla mappa pronta
	FParse::Value(FCommandLine::Get(), TEXT("durata="), Durata);
}

void AMisure::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);
	if (bFinito) return;
	Trascorso += DeltaSeconds;
	if (Trascorso > 3.f) Tempi.Add(DeltaSeconds * 1000.f); // i primi 3 secondi (caricamento) non contano

	// il giro: Amerigo cammina sempre in avanti girando piano, così attraversa vicoli e pezzi di mondo diversi
	if (ACharacter* A = UGameplayStatics::GetPlayerCharacter(this, 0))
	{
		if (APlayerController* PC = Cast<APlayerController>(A->GetController()))
		{
			PC->AddYawInput(FMath::Sin(Trascorso * 0.35f) * 0.6f);
			const FRotator Yaw(0.f, PC->GetControlRotation().Yaw, 0.f);
			A->AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::X), 1.f);
		}
	}
	if (Trascorso >= Durata + 3.f) { bFinito = true; Scrivi(); }
}

void AMisure::Scrivi()
{
	TArray<float> T = Tempi;
	T.Sort();
	float Somma = 0.f;
	for (float v : T) Somma += v;
	const float Media = T.Num() ? Somma / T.Num() : 0.f;
	const float Peggio1 = T.Num() ? T[FMath::Min(T.Num() - 1, FMath::FloorToInt(T.Num() * 0.99f))] : 0.f; // il "1% peggiore"
	const FPlatformMemoryStats Mem = FPlatformMemory::GetStats();
	const int32 Qualita = UGameUserSettings::GetGameUserSettings()->GetOverallScalabilityLevel();

	const FString Json = FString::Printf(
		TEXT("{\n  \"qualita\": %d,\n  \"risoluzione\": \"%dx%d\",\n  \"secondi\": %.1f,\n  \"fotogrammi\": %d,\n  \"fpsMedio\": %.1f,\n  \"fps1PerCentoPeggiore\": %.1f,\n  \"msMedio\": %.2f,\n  \"memoriaUsataMB\": %.0f,\n  \"avvioFinoAllaMappaSecondi\": %.1f\n}\n"),
		Qualita, GSystemResolution.ResX, GSystemResolution.ResY, Trascorso - 3.f, T.Num(),
		Media > 0 ? 1000.f / Media : 0.f, Peggio1 > 0 ? 1000.f / Peggio1 : 0.f, Media,
		Mem.UsedPhysical / (1024.0 * 1024.0), AvvioMondo);
	FFileHelper::SaveStringToFile(Json, *(FPaths::ProjectSavedDir() / TEXT("Misure/ultima.json")));
	UE_LOG(LogTemp, Display, TEXT("MISURE PRONTE:\n%s"), *Json);
	FGenericPlatformMisc::RequestExit(false);
}
