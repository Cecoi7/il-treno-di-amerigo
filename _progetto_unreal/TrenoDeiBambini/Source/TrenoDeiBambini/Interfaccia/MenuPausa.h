// Il menu di pausa (Esc): riprendi, qualità grafica Bassa / Media / Alta, esci.
// È costruito tutto nel codice (niente file dell'editor), con i widget di UMG.
#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "MenuPausa.generated.h"

class UTextBlock;
class UButton;

UCLASS()
class TRENODEIBAMBINI_API UMenuPausa : public UUserWidget
{
	GENERATED_BODY()

public:
	/** Apre il menu e mette in pausa il gioco. */
	static void Apri(APlayerController* PC);

protected:
	virtual TSharedRef<SWidget> RebuildWidget() override;
	virtual FReply NativeOnKeyDown(const FGeometry& InGeometry, const FKeyEvent& InKeyEvent) override;

	UFUNCTION() void Riprendi();
	UFUNCTION() void Bassa();
	UFUNCTION() void Media();
	UFUNCTION() void Alta();
	UFUNCTION() void Esci();

private:
	UButton* Bottone(class UVerticalBox* Dove, const FText& Testo);
	void ImpostaQualita(int32 Livello);
	void AggiornaScritta();

	UPROPERTY() TObjectPtr<UTextBlock> ScrittaQualita;
};
