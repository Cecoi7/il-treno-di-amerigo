#include "Giocatore/AmerigoCharacter.h"

#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/StaticMeshComponent.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "InputAction.h"
#include "InputMappingContext.h"
#include "InputModifiers.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"
#include "Interfaccia/MenuPausa.h"

// I colori di Amerigo nel 1946: maglia lisa troppo grande, calzoni corti, scarpe rotte, la coppola.
namespace Vestiti
{
	const FLinearColor Pelle = FLinearColor::FromSRGBColor(FColor(217, 168, 136));
	const FLinearColor Capelli = FLinearColor::FromSRGBColor(FColor(46, 36, 32));
	const FLinearColor Maglia = FLinearColor::FromSRGBColor(FColor(207, 196, 173));
	const FLinearColor Calzoni = FLinearColor::FromSRGBColor(FColor(91, 74, 58));
	const FLinearColor Scarpe = FLinearColor::FromSRGBColor(FColor(61, 47, 38));
	const FLinearColor Coppola = FLinearColor::FromSRGBColor(FColor(74, 68, 64));
	const FLinearColor Occhi = FLinearColor::FromSRGBColor(FColor(29, 23, 21));
}

AAmerigoCharacter::AAmerigoCharacter()
{
	PrimaryActorTick.bCanEverTick = true;

	// Amerigo ha 7 anni: la capsula di collisione è piccola (alta 1,2 m, larga 50 cm)
	GetCapsuleComponent()->InitCapsuleSize(25.f, 60.f);

	// il personaggio si gira verso dove cammina; la camera invece la gira il mouse
	bUseControllerRotationYaw = false;
	UCharacterMovementComponent* Mov = GetCharacterMovement();
	Mov->bOrientRotationToMovement = true;
	Mov->RotationRate = FRotator(0.f, 540.f, 0.f);
	Mov->MaxWalkSpeed = VelocitaNormale;
	Mov->MaxStepHeight = 30.f;            // può salire gradini e marciapiedi fino a 30 cm
	Mov->SetWalkableFloorAngle(50.f);     // le salite di Napoli sono ripide
	Mov->BrakingDecelerationWalking = 1600.f;
	Mov->JumpZVelocity = 0.f;             // niente salti: è un gioco di passeggiate, non di piattaforme

	// la camera: 4 metri dietro, un po' alta, spostata a destra (Amerigo sta a sinistra nello schermo)
	Braccio = CreateDefaultSubobject<USpringArmComponent>(TEXT("Braccio"));
	Braccio->SetupAttachment(RootComponent);
	Braccio->TargetArmLength = 420.f;
	Braccio->SocketOffset = FVector(0.f, 45.f, 70.f);
	Braccio->bUsePawnControlRotation = true;
	Braccio->bDoCollisionTest = true;      // ecco la parte che evita i muri
	Braccio->ProbeSize = 18.f;
	Braccio->bEnableCameraLag = true;
	Braccio->CameraLagSpeed = 12.f;

	Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
	Camera->SetupAttachment(Braccio, USpringArmComponent::SocketName);
	Camera->bUsePawnControlRotation = false;
	Camera->SetFieldOfView(70.f);

	CostruisciCorpo();
}

/** Un pezzo del corpo: una forma semplice del motore, scalata e colorata. */
UStaticMeshComponent* AAmerigoCharacter::Pezzo(USceneComponent* Padre, const TCHAR* Nome, UStaticMesh* Forma, FVector Pos, FVector Scala, FLinearColor Colore)
{
	UStaticMeshComponent* M = CreateDefaultSubobject<UStaticMeshComponent>(Nome);
	M->SetupAttachment(Padre);
	M->SetStaticMesh(Forma);
	M->SetRelativeLocation(Pos);
	M->SetRelativeScale3D(Scala);       // le forme del motore sono da 1 metro: Scala 0.1 = 10 cm
	M->SetCollisionEnabled(ECollisionEnabled::NoCollision);
	M->SetCastShadow(true);
	// il colore lo applichiamo in BeginPlay (serve un materiale "dinamico"); intanto lo ricordiamo
	PezziColorati.Add(M);
	ColoriPezzi.Add(Colore);
	return M;
}

void AAmerigoCharacter::CostruisciCorpo()
{
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cubo(TEXT("/Engine/BasicShapes/Cube.Cube"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Sfera(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
	static ConstructorHelpers::FObjectFinder<UStaticMesh> Cilindro(TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));

	// l'origine del corpo è ai piedi: la capsula ha il centro a 60 cm da terra
	USceneComponent* Corpo = CreateDefaultSubobject<USceneComponent>(TEXT("Corpo"));
	Corpo->SetupAttachment(RootComponent);
	Corpo->SetRelativeLocation(FVector(0.f, 0.f, -60.f));

	// le gambe: lo snodo è all'anca (a 62 cm), la gamba pende in giù
	auto Gamba = [&](const TCHAR* Nome, float Y) {
		USceneComponent* Anca = CreateDefaultSubobject<USceneComponent>(Nome);
		Anca->SetupAttachment(Corpo);
		Anca->SetRelativeLocation(FVector(0.f, Y, 62.f));
		const FString N(Nome);
		Pezzo(Anca, *(N + TEXT("_Calzone")), Cubo.Object, FVector(0, 0, -10), FVector(.13f, .12f, .2f), Vestiti::Calzoni);
		Pezzo(Anca, *(N + TEXT("_Gamba")), Cubo.Object, FVector(0, 0, -38), FVector(.09f, .085f, .38f), Vestiti::Pelle);
		Pezzo(Anca, *(N + TEXT("_Scarpa")), Cubo.Object, FVector(3, 0, -58.5f), FVector(.19f, .11f, .07f), Vestiti::Scarpe);
		return Anca;
	};
	GambaSinistra = Gamba(TEXT("GambaSinistra"), -8.5f);
	GambaDestra = Gamba(TEXT("GambaDestra"), 8.5f);

	// il busto (si piega un poco in avanti quando cammina)
	Busto = CreateDefaultSubobject<USceneComponent>(TEXT("Busto"));
	Busto->SetupAttachment(Corpo);
	Busto->SetRelativeLocation(FVector(0, 0, 62));
	Pezzo(Busto, TEXT("Maglia"), Cubo.Object, FVector(0, 0, 20), FVector(.19f, .32f, .4f), Vestiti::Maglia);
	Pezzo(Busto, TEXT("Cintura"), Cubo.Object, FVector(0, 0, 0), FVector(.18f, .3f, .1f), Vestiti::Calzoni);

	auto Braccio_ = [&](const TCHAR* Nome, float Y) {
		USceneComponent* Spalla = CreateDefaultSubobject<USceneComponent>(Nome);
		Spalla->SetupAttachment(Busto);
		Spalla->SetRelativeLocation(FVector(0, Y, 38));
		const FString N(Nome);
		Pezzo(Spalla, *(N + TEXT("_Manica")), Cubo.Object, FVector(0, 0, -10), FVector(.1f, .09f, .22f), Vestiti::Maglia);
		Pezzo(Spalla, *(N + TEXT("_Mano")), Cubo.Object, FVector(0, 0, -30), FVector(.075f, .07f, .2f), Vestiti::Pelle);
		return Spalla;
	};
	BraccioSinistro = Braccio_(TEXT("BraccioSinistro"), -20.f);
	BraccioDestro = Braccio_(TEXT("BraccioDestro"), 20.f);

	// la testa: un po' grande, come quella dei bambini
	Pezzo(Busto, TEXT("Collo"), Cubo.Object, FVector(0, 0, 49), FVector(.08f, .08f, .06f), Vestiti::Pelle);
	Pezzo(Busto, TEXT("Testa"), Sfera.Object, FVector(0, 0, 64), FVector(.3f, .3f, .3f), Vestiti::Pelle);
	Pezzo(Busto, TEXT("Capelli"), Sfera.Object, FVector(-2.5f, 0, 68), FVector(.31f, .31f, .22f), Vestiti::Capelli);
	Pezzo(Busto, TEXT("OcchioS"), Cubo.Object, FVector(14, -5, 65), FVector(.02f, .025f, .03f), Vestiti::Occhi);
	Pezzo(Busto, TEXT("OcchioD"), Cubo.Object, FVector(14, 5, 65), FVector(.02f, .025f, .03f), Vestiti::Occhi);
	Pezzo(Busto, TEXT("Coppola"), Cilindro.Object, FVector(-1, 0, 77), FVector(.33f, .33f, .07f), Vestiti::Coppola);
	Pezzo(Busto, TEXT("Visiera"), Cubo.Object, FVector(15, 0, 74.5f), FVector(.1f, .2f, .02f), Vestiti::Coppola);
}

void AAmerigoCharacter::BeginPlay()
{
	Super::BeginPlay();

	// colora i pezzi: un materiale semplice con un parametro "Colore" (creato dallo script Strumenti/prepara_progetto.py)
	if (UMaterialInterface* Base = LoadObject<UMaterialInterface>(nullptr, TEXT("/Game/Materiali/M_Colore.M_Colore")))
	{
		for (int32 i = 0; i < PezziColorati.Num(); i++)
		{
			UMaterialInstanceDynamic* D = UMaterialInstanceDynamic::Create(Base, this);
			D->SetVectorParameterValue(TEXT("Colore"), ColoriPezzi[i]);
			PezziColorati[i]->SetMaterial(0, D);
		}
	}
	CreaComandi();
}

/**
 * I comandi, creati nel codice invece che come file nell'editor:
 * WASD/frecce o stick sinistro per camminare, mouse o stick destro per guardare, Shift per andare piano, Esc per il menu.
 */
void AAmerigoCharacter::CreaComandi()
{
	APlayerController* PC = Cast<APlayerController>(GetController());
	if (!PC) return;

	AzioneMuovi = NewObject<UInputAction>(this);  AzioneMuovi->ValueType = EInputActionValueType::Axis2D;
	AzioneGuarda = NewObject<UInputAction>(this); AzioneGuarda->ValueType = EInputActionValueType::Axis2D;
	AzioneLento = NewObject<UInputAction>(this);  AzioneLento->ValueType = EInputActionValueType::Boolean;
	AzionePausa = NewObject<UInputAction>(this);  AzionePausa->ValueType = EInputActionValueType::Boolean;
	Mappa = NewObject<UInputMappingContext>(this);

	// un tasto dà un valore sull'asse X; per farlo diventare "avanti" (asse Y) lo si scambia (Swizzle),
	// per farlo diventare "indietro" o "sinistra" lo si nega (Negate)
	auto Tasto = [&](UInputAction* A, FKey K, bool bScambia, bool bNega) {
		FEnhancedActionKeyMapping& M = Mappa->MapKey(A, K);
		if (bScambia) M.Modifiers.Add(NewObject<UInputModifierSwizzleAxis>(this));
		if (bNega) M.Modifiers.Add(NewObject<UInputModifierNegate>(this));
	};
	Tasto(AzioneMuovi, EKeys::W, true, false);     Tasto(AzioneMuovi, EKeys::Up, true, false);
	Tasto(AzioneMuovi, EKeys::S, true, true);      Tasto(AzioneMuovi, EKeys::Down, true, true);
	Tasto(AzioneMuovi, EKeys::D, false, false);    Tasto(AzioneMuovi, EKeys::Right, false, false);
	Tasto(AzioneMuovi, EKeys::A, false, true);     Tasto(AzioneMuovi, EKeys::Left, false, true);
	Tasto(AzioneMuovi, EKeys::Gamepad_Left2D, false, false);
	Tasto(AzioneGuarda, EKeys::Mouse2D, false, false);
	Tasto(AzioneGuarda, EKeys::Gamepad_Right2D, false, false);
	Tasto(AzioneLento, EKeys::LeftShift, false, false);
	Tasto(AzionePausa, EKeys::Escape, false, false);
	Tasto(AzionePausa, EKeys::Gamepad_Special_Right, false, false);

	if (UEnhancedInputLocalPlayerSubsystem* Sub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
		Sub->AddMappingContext(Mappa, 0);

	if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(InputComponent))
	{
		EIC->BindAction(AzioneMuovi, ETriggerEvent::Triggered, this, &AAmerigoCharacter::Muovi);
		EIC->BindAction(AzioneGuarda, ETriggerEvent::Triggered, this, &AAmerigoCharacter::Guarda);
		EIC->BindAction(AzioneLento, ETriggerEvent::Started, this, &AAmerigoCharacter::LentoGiu);
		EIC->BindAction(AzioneLento, ETriggerEvent::Completed, this, &AAmerigoCharacter::LentoSu);
		EIC->BindAction(AzionePausa, ETriggerEvent::Started, this, &AAmerigoCharacter::Pausa);
	}
}

void AAmerigoCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	// i collegamenti si fanno in CreaComandi (dopo BeginPlay, quando il controller c'è già)
	Super::SetupPlayerInputComponent(PlayerInputComponent);
}

void AAmerigoCharacter::Muovi(const FInputActionValue& Valore)
{
	const FVector2D V = Valore.Get<FVector2D>();
	if (!Controller) return;
	// "avanti" è la direzione in cui guarda la camera, ma solo in orizzontale
	const FRotator Yaw(0.f, Controller->GetControlRotation().Yaw, 0.f);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::X), V.Y);
	AddMovementInput(FRotationMatrix(Yaw).GetUnitAxis(EAxis::Y), V.X);
}

void AAmerigoCharacter::Guarda(const FInputActionValue& Valore)
{
	const FVector2D V = Valore.Get<FVector2D>() * Sensibilita;
	AddControllerYawInput(V.X);
	AddControllerPitchInput(-V.Y);
}

void AAmerigoCharacter::LentoGiu(const FInputActionValue&) { GetCharacterMovement()->MaxWalkSpeed = VelocitaPiano; }
void AAmerigoCharacter::LentoSu(const FInputActionValue&) { GetCharacterMovement()->MaxWalkSpeed = VelocitaNormale; }

void AAmerigoCharacter::Pausa(const FInputActionValue&)
{
	UMenuPausa::Apri(Cast<APlayerController>(GetController()));
}

void AAmerigoCharacter::Tick(float DeltaSeconds)
{
	Super::Tick(DeltaSeconds);

	// la camminata: braccia e gambe oscillano in proporzione alla velocità
	const float Vel = GetVelocity().Size2D();                 // cm/s
	const float Ampiezza = FMath::Min(1.f, Vel / 380.f);
	FasePasso += DeltaSeconds * (2.2f + Vel / 100.f * 2.4f);
	const float S = FMath::Sin(FasePasso) * 40.f * Ampiezza;  // gradi
	GambaSinistra->SetRelativeRotation(FRotator(S, 0, 0));
	GambaDestra->SetRelativeRotation(FRotator(-S, 0, 0));
	BraccioSinistro->SetRelativeRotation(FRotator(-S * 0.8f, 0, 0));
	BraccioDestro->SetRelativeRotation(FRotator(S * 0.8f, 0, 0));
	// su e giù a ogni passo, piegato appena in avanti; da fermo respira
	const float Su = FMath::Abs(FMath::Cos(FasePasso)) * 3.5f * Ampiezza + FMath::Sin(GetWorld()->GetTimeSeconds() * 1.4f) * 0.4f;
	Busto->SetRelativeLocation(FVector(0, 0, 62 + Su));
	Busto->SetRelativeRotation(FRotator(-7.f * Ampiezza, 0, 0));
}
