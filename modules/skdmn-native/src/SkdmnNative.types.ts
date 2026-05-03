export type Modifier = 'ALT' | 'CTRL' | 'SHIFT' | 'META';

export type Binding = {
  id: string;
  modifiers: Modifier[];
  keyCode: number;
  keyLabel: string;
  packageName: string;
  appLabel: string;
};

export type InstalledApp = {
  packageName: string;
  label: string;
  iconBase64: string | null;
};

export type CapturedKey = {
  keyCode: number;
  keyLabel: string;
  modifiers: Modifier[];
};

export type DaemonState = {
  enabled: boolean;
};

export type SkdmnNativeModuleEvents = {
  onKeyCaptured: (key: CapturedKey) => void;
  onDaemonStateChanged: (state: DaemonState) => void;
};
