// Le dipendenze del modulo di gioco: solo quelle che servono davvero (decisione del QA).
using UnrealBuildTool;

public class TrenoDeiBambini : ModuleRules
{
	public TrenoDeiBambini(ReadOnlyTargetRules Target) : base(Target)
	{
		PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
		PublicDependencyModuleNames.AddRange(new string[] {
			"Core", "CoreUObject", "Engine",   // il motore
			"InputCore", "EnhancedInput",      // tastiera, mouse, gamepad
			"UMG", "Slate", "SlateCore"        // il menu e le scritte a schermo
		});
		// gli #include partono dalla cartella del modulo: es. "Giocatore/AmerigoCharacter.h"
		PublicIncludePaths.Add(ModuleDirectory);
	}
}
