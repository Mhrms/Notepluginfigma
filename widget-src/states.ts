export type NoteState = 'new' | 'changes' | 'conditions' | 'update' | 'question' | 'notes';
export type Direction = 'ltr' | 'rtl';
export type ConnectorSide = 'left' | 'right' | 'top' | 'bottom' | 'none';
export type WidgetSize = 'small' | 'medium' | 'large';

export interface StateConfig {
  key: NoteState;
  emoji: string;
  labelEn: string;
  labelAr: string;
  accentColor: string;
}

export const STATE_CONFIGS: Record<NoteState, StateConfig> = {
  new:        { key: 'new',        emoji: '🎉', labelEn: 'New',        labelAr: 'جديد',    accentColor: '#6CBF67' },
  changes:    { key: 'changes',    emoji: '❗️', labelEn: 'Changes',    labelAr: 'تغييرات', accentColor: '#E05555' },
  conditions: { key: 'conditions', emoji: '⚙️', labelEn: 'Conditions', labelAr: 'شروط',    accentColor: '#F0A030' },
  update:     { key: 'update',     emoji: '♻️', labelEn: 'Update',     labelAr: 'تحديث',   accentColor: '#4A90D9' },
  question:   { key: 'question',   emoji: '🙋', labelEn: 'Question',   labelAr: 'سؤال',    accentColor: '#9B59B6' },
  notes:      { key: 'notes',      emoji: '📝', labelEn: 'Notes',      labelAr: 'ملاحظات', accentColor: '#4A90D9' },
};

export const SIZE_WIDTHS: Record<WidgetSize, number> = {
  small:  260,
  medium: 340,
  large:  420,
};

export const LTR_FONT = 'Inter';
export const RTL_FONT = 'IBM Plex Sans Arabic';
