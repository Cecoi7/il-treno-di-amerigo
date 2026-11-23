#include "Interfaccia/MenuPausa.h"

#include "Blueprint/WidgetTree.h"
#include "Components/Border.h"
#include "Components/Button.h"
#include "Components/TextBlock.h"
#include "Components/VerticalBox.h"
#include "Components/VerticalBoxSlot.h"
#include "GameFramework/GameUserSettings.h"
#include "Kismet/GameplayStatics.h"
#include "Kismet/KismetSystemLibrary.h"

// i colori del menu: carta vecchia e inchiostro, come un quaderno di scuola del 1946
static const FLinearColor Carta = FLinearColor::FromSRGBColor(FColor(236, 226, 204, 235));
static const FLinearColor Inchiostro = FLinearColor::FromSRGBColor(FColor(52, 40, 32));

void UMenuPausa::Apri(APlayerController* PC)
{
	if (!PC) return;
	UMenuPausa* M = CreateWidget<UMenuPausa>(PC, UMenuPausa::StaticClass());
	M->AddToViewport(10);
	M->SetIsFocusable(true);
	FInputModeUIOnly Modo;
	Modo.SetWidgetToFocus(M->TakeWidget());
	PC->SetInputMode(Modo);
	PC->bShowMouseCursor = true;
	UGameplayStatics::SetGamePaused(PC, true);
}

UButton* UMenuPausa::Bottone(UVerticalBox* Dove, const FText& Testo)
{
	UButton* B = WidgetTree->ConstructWidget<UButton>();
	UTextBlock* T = WidgetTree->ConstructWidget<UTextBlock>();
	T->SetText(Testo);
	T->SetColorAndOpacity(FSlateColor(Inchiostro));
	FSlateFontInfo F = T->GetFont();
	F.Size = 20;
	T->SetFont(F);
	B->AddChild(T);
	B->SetBackgroundColor(FLinearColor(1.f, 0.97f, 0.9f, 1.f));
	if (UVerticalBoxSlot* S = Dove->AddChildToVerticalBox(B))
	{
		S->SetPadding(FMargin(0, 6));
		S->SetHorizontalAlignment(HAlign_Fill);
	}
	return B;
}

TSharedRef<SWidget> UMenuPausa::RebuildWidget()
{
	if (WidgetTree && !WidgetTree->RootWidget)
	{
		// lo sfondo: un velo scuro su tutto lo schermo, e al centro il foglio
		UBorder* Velo = WidgetTree->ConstructWidget<UBorder>();
		Velo->SetBrushColor(FLinearColor(0.02f, 0.015f, 0.01f, 0.55f));
		Velo->SetHorizontalAlignment(HAlign_Center);
		Velo->SetVerticalAlignment(VAlign_Center);
		WidgetTree->RootWidget = Velo;

		UBorder* Foglio = WidgetTree->ConstructWidget<UBorder>();
		Foglio->SetBrushColor(Carta);
		Foglio->SetPadding(FMargin(48, 32));
		Velo->AddChild(Foglio);

		UVerticalBox* Col = WidgetTree->ConstructWidget<UVerticalBox>();
		Foglio->AddChild(Col);

		UTextBlock* Titolo = WidgetTree->ConstructWidget<UTextBlock>();
		Titolo->SetText(FText::FromString(TEXT("Il treno dei bambini")));
		Titolo->SetColorAndOpacity(FSlateColor(Inchiostro));
		FSlateFontInfo F = Titolo->GetFont();
		F.Size = 34;
		Titolo->SetFont(F);
		Col->AddChildToVerticalBox(Titolo)->SetPadding(FMargin(0, 0, 0, 18));

		Bottone(Col, FText::FromString(TEXT("Riprendi")))->OnClicked.AddDynamic(this, &UMenuPausa::Riprendi);

		ScrittaQualita = WidgetTree->ConstructWidget<UTextBlock>();
		ScrittaQualita->SetColorAndOpacity(FSlateColor(Inchiostro));
		Col->AddChildToVerticalBox(ScrittaQualita)->SetPadding(FMargin(0, 18, 0, 4));
		AggiornaScritta();

		Bottone(Col, FText::FromString(TEXT("Qualità bassa")))->OnClicked.AddDynamic(this, &UMenuPausa::Bassa);
		Bottone(Col, FText::FromString(TEXT("Qualità media")))->OnClicked.AddDynamic(this, &UMenuPausa::Media);
		Bottone(Col, FText::FromString(TEXT("Qualità alta")))->OnClicked.AddDynamic(this, &UMenuPausa::Alta);
		Bottone(Col, FText::FromString(TEXT("Esci dal gioco")))->OnClicked.AddDynamic(this, &UMenuPausa::Esci);
	}
	return Super::RebuildWidget();
}

void UMenuPausa::AggiornaScritta()
{
	static const TCHAR* Nomi[] = { TEXT("Bassa"), TEXT("Media"), TEXT("Alta") };
	const int32 L = FMath::Clamp(UGameUserSettings::GetGameUserSettings()->GetOverallScalabilityLevel(), 0, 2);
	if (ScrittaQualita) ScrittaQualita->SetText(FText::FromString(FString::Printf(TEXT("Qualità grafica: %s"), Nomi[L])));
}

void UMenuPausa::ImpostaQualita(int32 Livello)
{
	UGameUserSettings* Imp = UGameUserSettings::GetGameUserSettings();
	Imp->SetOverallScalabilityLevel(Livello);   // ombre, distanza di vista, risoluzione... tutto insieme
	Imp->ApplySettings(false);
	Imp->SaveSettings();                        // resta anche alla prossima partita
	AggiornaScritta();
}

void UMenuPausa::Bassa() { ImpostaQualita(0); }
void UMenuPausa::Media() { ImpostaQualita(1); }
void UMenuPausa::Alta() { ImpostaQualita(2); }

void UMenuPausa::Riprendi()
{
	APlayerController* PC = GetOwningPlayer();
	RemoveFromParent();
	if (!PC) return;
	PC->SetInputMode(FInputModeGameOnly());
	PC->bShowMouseCursor = false;
	UGameplayStatics::SetGamePaused(PC, false);
}

void UMenuPausa::Esci()
{
	UKismetSystemLibrary::QuitGame(this, GetOwningPlayer(), EQuitPreference::Quit, false);
}

FReply UMenuPausa::NativeOnKeyDown(const FGeometry& InGeometry, const FKeyEvent& InKeyEvent)
{
	// Esc (o Start sul gamepad) richiude il menu
	if (InKeyEvent.GetKey() == EKeys::Escape || InKeyEvent.GetKey() == EKeys::Gamepad_Special_Right)
	{
		Riprendi();
		return FReply::Handled();
	}
	return Super::NativeOnKeyDown(InGeometry, InKeyEvent);
}
