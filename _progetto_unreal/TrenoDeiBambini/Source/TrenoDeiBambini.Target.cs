// Il "bersaglio" di compilazione del gioco (quello che diventa il .exe).
using UnrealBuildTool;

public class TrenoDeiBambiniTarget : TargetRules
{
	public TrenoDeiBambiniTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("TrenoDeiBambini");
	}
}
