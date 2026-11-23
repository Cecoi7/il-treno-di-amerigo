// Amerigo: il personaggio che il giocatore muove, in terza persona.
// Il corpo è fatto di forme semplici del motore (cubi, sfere, cilindri) colorate: niente modelli da importare.
// Braccia e gambe si muovono nel codice (Tick) quando cammina: un'animazione semplice ma viva.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "InputActionValue.h"
#include "AmerigoCharacter.generated.h"

class USpringArmComponent;
class UCameraComponent;
class UInputAction;
class UInputMappingContext;
class UStaticMeshComponent;

UCLASS()
class TRENODEIBAMBINI_API AAmerigoCharacter : public ACharacter
{
	GENERATED_BODY()

public:
	AAmerigoCharacter();

	virtual void Tick(float DeltaSeconds) override;
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

protected:
	virtual void BeginPlay() override;

	// ---- la camera: un "braccio a molla" che si accorcia da solo quando dietro c'è un muro ----
	UPROPERTY(VisibleAnywhere, Category = "Camera") TObjectPtr<USpringArmComponent> Braccio;
	UPROPERTY(VisibleAnywhere, Category = "Camera") TObjectPtr<UCameraComponent> Camera;

	// ---- i comandi (creati nel codice, vedi CreaComandi) ----
	UPROPERTY() TObjectPtr<UInputMappingContext> Mappa;
	UPROPERTY() TObjectPtr<UInputAction> AzioneMuovi;
	UPROPERTY() TObjectPtr<UInputAction> AzioneGuarda;
	UPROPERTY() TObjectPtr<UInputAction> AzioneLento;
	UPROPERTY() TObjectPtr<UInputAction> AzionePausa;

	// ---- il corpo: i pezzi che si muovono ----
	UPROPERTY() TObjectPtr<USceneComponent> Busto;
	UPROPERTY() TObjectPtr<USceneComponent> GambaSinistra;
	UPROPERTY() TObjectPtr<USceneComponent> GambaDestra;
	UPROPERTY() TObjectPtr<USceneComponent> BraccioSinistro;
	UPROPERTY() TObjectPtr<USceneComponent> BraccioDestro;

	/** Velocità: camminando normale e "piano" (Shift tenuto), in cm/s come tutto in Unreal. */
	UPROPERTY(EditAnywhere, Category = "Movimento") float VelocitaNormale = 400.f;
	UPROPERTY(EditAnywhere, Category = "Movimento") float VelocitaPiano = 170.f;
	/** Sensibilità del mouse (la cambia il menu impostazioni). */
	UPROPERTY(EditAnywhere, Category = "Movimento") float Sensibilita = 1.f;

private:
	void CreaComandi();
	void CostruisciCorpo();
	UStaticMeshComponent* Pezzo(USceneComponent* Padre, const TCHAR* Nome, UStaticMesh* Forma, FVector Pos, FVector Scala, FLinearColor Colore);

	void Muovi(const FInputActionValue& Valore);
	void Guarda(const FInputActionValue& Valore);
	void LentoGiu(const FInputActionValue& Valore);
	void LentoSu(const FInputActionValue& Valore);
	void Pausa(const FInputActionValue& Valore);

	float FasePasso = 0.f;

	/** I pezzi del corpo e il loro colore, da applicare in BeginPlay. */
	UPROPERTY() TArray<TObjectPtr<UStaticMeshComponent>> PezziColorati;
	TArray<FLinearColor> ColoriPezzi;
};
