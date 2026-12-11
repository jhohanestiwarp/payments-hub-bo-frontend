export interface InputsForm {
  controlName: string;
  controlType: string;
  controlLabel: string;
  controlPlaceholder: string;
  controlOptions?: controlOptions[];
  mandatoryMarker: boolean;
  icon: boolean;
  typeSelect?: string;
  nameIcon?: string;
  min?: number;
  max?: number;
  blockCopy?: boolean;
  blockPaste?: boolean;
  blockCut?: boolean;
}

interface controlOptions {
  value: string;
  label: string;
}
