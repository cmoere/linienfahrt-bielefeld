using UnrealBuildTool;

public class LinienfahrtTarget : TargetRules
{
	public LinienfahrtTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Game;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("Linienfahrt");
	}
}
