using UnrealBuildTool;

public class LinienfahrtEditorTarget : TargetRules
{
	public LinienfahrtEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("Linienfahrt");
	}
}
