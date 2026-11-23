// Le misure del QA: un giro automatico per Napoli che registra FPS, memoria e tempi.
// Si attiva solo lanciando il gioco con l'opzione -misura: in una partita normale non esiste.
// Alla fine scrive Saved/Misure/ultima.json, da cui si compila PERFORMANCE.md.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Misure.generated.h"

UCLASS()
class TRENODEIBAMBINI_API AMisure : public AActor
{
	GENERATED_BODY()

public:
	AMisure();
	virtual void Tick(float DeltaSeconds) override;

protected:
	virtual void BeginPlay() override;

private:
	void Scrivi();

	TArray<float> Tempi;          // durata di ogni fotogramma, in millisecondi
	float Trascorso = 0.f;
	float Durata = 60.f;          // secondi di giro
	double AvvioMondo = 0.0;      // quando la mappa è stata pronta
	bool bFinito = false;
};
