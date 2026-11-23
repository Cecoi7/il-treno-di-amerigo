// Le regole della partita: chi è il giocatore (Amerigo) e cosa succede all'avvio.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "TrenoGameMode.generated.h"

UCLASS()
class TRENODEIBAMBINI_API ATrenoGameMode : public AGameModeBase
{
	GENERATED_BODY()

public:
	ATrenoGameMode();
	virtual void StartPlay() override;
};
