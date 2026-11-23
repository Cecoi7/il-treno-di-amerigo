// Un pezzo di città (64 × 64 metri). Lo riempie lo script Strumenti/genera_napoli.py.
// Tutta la città è fatta di scatole colorate: un solo cubo del motore, ripetuto migliaia di volte
// (instancing) con misure, posizione e colore diversi. La scheda video lo disegna in pochissimi ordini.
//
// Ogni pezzo ha tre gruppi di scatole:
//   Grandi    → muri, tetti, strade: si vedono da lontano
//   Dettagli  → finestre, persiane, balconi, sedie: spariscono oltre i 120 m (nessuno li vedrebbe)
//   Luci      → lumini e bassi illuminati: materiale che fa luce da sé, senza luci vere
// Con World Partition ogni pezzo si carica e si scarica da solo quando Amerigo si avvicina o si allontana.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "ChunkCitta.generated.h"

class UHierarchicalInstancedStaticMeshComponent;

UCLASS()
class TRENODEIBAMBINI_API AChunkCitta : public AActor
{
	GENERATED_BODY()

public:
	AChunkCitta();

	/**
	 * Aggiunge scatole a un gruppo (0 = grandi, 1 = dettagli, 2 = luci).
	 * Ogni scatola è una trasformazione (posizione, rotazione, misura in metri) e un colore.
	 * La chiama lo script Python: per questo è "BlueprintCallable".
	 */
	UFUNCTION(BlueprintCallable, Category = "Citta")
	void Riempi(int32 Gruppo, const TArray<FTransform>& Scatole, const TArray<FLinearColor>& Colori);

	/** Toglie tutte le scatole (per rigenerare la città da capo). */
	UFUNCTION(BlueprintCallable, Category = "Citta")
	void Svuota();

	/** Quanto lontano si vedono i dettagli, in metri. */
	UPROPERTY(EditAnywhere, Category = "Citta") float DistanzaDettagli = 120.f;

protected:
	UPROPERTY(VisibleAnywhere) TObjectPtr<UHierarchicalInstancedStaticMeshComponent> Grandi;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UHierarchicalInstancedStaticMeshComponent> Dettagli;
	UPROPERTY(VisibleAnywhere) TObjectPtr<UHierarchicalInstancedStaticMeshComponent> Luci;

private:
	UHierarchicalInstancedStaticMeshComponent* Gruppo(const TCHAR* Nome, bool bCollisione, bool bOmbre);
};
