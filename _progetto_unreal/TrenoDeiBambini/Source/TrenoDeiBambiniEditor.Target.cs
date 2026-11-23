// Il bersaglio di compilazione per l'editor di Unreal (per lavorare sul gioco).
using UnrealBuildTool;

public class TrenoDeiBambiniEditorTarget : TargetRules
{
	public TrenoDeiBambiniEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("TrenoDeiBambini");
	}
}
