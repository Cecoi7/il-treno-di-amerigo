#include "Sistema/TrenoGameMode.h"

#include "GameFramework/GameUserSettings.h"
#include "Giocatore/AmerigoCharacter.h"
#include "Sistema/Misure.h"

ATrenoGameMode::ATrenoGameMode()
{
	DefaultPawnClass = AAmerigoCharacter::StaticClass();
}

void ATrenoGameMode::StartPlay()
{
	// la prima volta in assoluto si parte da qualità Media (livello 1); poi vale quella scelta nel menu
	UGameUserSettings* Imp = UGameUserSettings::GetGameUserSettings();
	if (Imp->GetOverallScalabilityLevel() < 0 || Imp->GetOverallScalabilityLevel() > 2)
	{
		Imp->SetOverallScalabilityLevel(1);
		Imp->ApplySettings(false);
		Imp->SaveSettings();
	}
	Super::StartPlay();
	// misure del QA: si attivano solo lanciando il gioco con "-misura" (vedi Sistema/Misure.cpp)
	if (FParse::Param(FCommandLine::Get(), TEXT("misura")))
		GetWorld()->SpawnActor<AMisure>();
}
