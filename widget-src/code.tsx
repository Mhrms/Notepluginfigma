const { widget } = figma;
const {
  AutoLayout,
  Text,
  useSyncedState,
  usePropertyMenu,
  useEffect,
  useWidgetNodeId,
  waitForTask,
} = widget;

import {
  NoteState, Direction, ConnectorSide, WidgetSize,
  STATE_CONFIGS, SIZE_WIDTHS, LTR_FONT, RTL_FONT,
} from './states';

// ── Helpers ──────────────────────────────────────────────────────────

function hexToRgba(hex: string, a: number): { r: number; g: number; b: number; a: number } {
  return {
    r: parseInt(hex.slice(1, 3), 16) / 255,
    g: parseInt(hex.slice(3, 5), 16) / 255,
    b: parseInt(hex.slice(5, 7), 16) / 255,
    a,
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  return {
    r: parseInt(hex.slice(1, 3), 16) / 255,
    g: parseInt(hex.slice(3, 5), 16) / 255,
    b: parseInt(hex.slice(5, 7), 16) / 255,
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return (name.slice(0, 2) || 'UN').toUpperCase();
}

// ── Companion text node creator ───────────────────────────────────────
// Creates a native Figma text node overlaid on the widget's body area.
// The text node supports full Figma formatting: bold, bullets, fonts, RTL.

async function createCompanionTextNode(
  widgetNodeId: string,
  widgetWidth: number,
  isRTL: boolean,
  accentHex: string,
): Promise<void> {
  const wNode = figma.getNodeById(widgetNodeId) as any;
  if (!wNode) return;

  // Load preferred font with Inter fallback
  const preferredFamily = isRTL ? RTL_FONT : LTR_FONT;
  let fontName: FontName = { family: 'Inter', style: 'Regular' };
  try {
    await figma.loadFontAsync({ family: preferredFamily, style: 'Regular' });
    fontName = { family: preferredFamily, style: 'Regular' };
  } catch {
    await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  }

  // Body area offsets (relative to widget top-left)
  // Header: ~52px  |  divider: 1px  |  outer pad: 12px  |  inner pad: 12px
  const sideOffset = 26; // 14 outer + 12 inner
  const topOffset  = 77; // 52 header + 1 divider + 12 outer + 12 inner
  const textWidth  = widgetWidth - sideOffset * 2;

  // Create the text node
  const textNode = figma.createText();
  textNode.name = '✏️ Note';
  textNode.fontName = fontName;
  textNode.fontSize = 13;
  textNode.characters = '';
  textNode.textAutoResize = 'HEIGHT';
  textNode.resize(textWidth, 80);
  textNode.textAlignHorizontal = isRTL ? 'RIGHT' : 'LEFT';
  textNode.fills = [{ type: 'SOLID', color: hexToRgb('#333333') }];

  // Append to the same parent as the widget
  const parent = wNode.parent;
  const appendTo = (parent && parent.type !== 'DOCUMENT') ? parent : figma.currentPage;
  appendTo.appendChild(textNode);

  // Position over the body area
  textNode.x = wNode.x + sideOffset;
  textNode.y = wNode.y + topOffset;

  // Group widget card + text node so they move together
  try {
    const group = figma.group([wNode, textNode], appendTo);
    group.name = '📝 Note Card';
    figma.currentPage.selection = [group];
  } catch {
    // Grouping failed (e.g. widget in a section) — leave as siblings
    figma.currentPage.selection = [textNode];
  }

  figma.viewport.scrollAndZoomIntoView([textNode]);
}

// ── Widget ────────────────────────────────────────────────────────────

function NotesWidget() {
  const widgetNodeId = useWidgetNodeId();

  const [noteState,     setNoteState]     = useSyncedState<NoteState>('noteState', 'notes');
  const [direction,     setDirection]     = useSyncedState<Direction>('direction', 'ltr');
  const [connectorSide, setConnectorSide] = useSyncedState<ConnectorSide>('connectorSide', 'right');
  const [size,          setSize]          = useSyncedState<WidgetSize>('size', 'medium');
  const [authorName,    setAuthorName]    = useSyncedState<string>('authorName', '');
  const [createdAt,     setCreatedAt]     = useSyncedState<string>('createdAt', '');
  const [initialized,   setInitialized]   = useSyncedState<boolean>('initialized', false);

  // ── Init: author info + companion text node ────────────────────────
  useEffect(() => {
    if (!authorName) {
      const user = figma.currentUser;
      setAuthorName(user?.name || 'User Name');
      const d    = new Date();
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dd   = String(d.getDate()).padStart(2, '0');
      const mm   = String(d.getMonth() + 1).padStart(2, '0');
      setCreatedAt(`${days[d.getDay()]} - ${dd}/${mm}/${d.getFullYear()}`);
    }

    if (!initialized) {
      // Mark initialized synchronously to prevent duplicate creation
      setInitialized(true);
      const isRTL  = direction === 'rtl';
      const accent = STATE_CONFIGS[noteState].accentColor;
      const width  = SIZE_WIDTHS[size];
      waitForTask(() => createCompanionTextNode(widgetNodeId, width, isRTL, accent));
    }
  });

  // ── Property menu ─────────────────────────────────────────────────
  const addTextIcon = `<svg width="16" height="16" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><path d="M8 3v10M3 8h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;

  usePropertyMenu(
    [
      {
        itemType: 'dropdown',
        propertyName: 'noteState',
        tooltip: 'State',
        selectedOption: noteState,
        options: [
          { label: '🎉 New',        option: 'new'        },
          { label: '❗️ Changes',   option: 'changes'    },
          { label: '⚙️ Conditions', option: 'conditions' },
          { label: '♻️ Update',    option: 'update'     },
          { label: '🙋 Question',  option: 'question'   },
          { label: '📝 Notes',     option: 'notes'      },
        ],
      },
      { itemType: 'separator' },
      {
        itemType: 'dropdown',
        propertyName: 'direction',
        tooltip: 'Direction',
        selectedOption: direction,
        options: [
          { label: 'LTR',   option: 'ltr' },
          { label: 'RTL ↰', option: 'rtl' },
        ],
      },
      { itemType: 'separator' },
      {
        itemType: 'dropdown',
        propertyName: 'connectorSide',
        tooltip: 'Connector',
        selectedOption: connectorSide,
        options: [
          { label: 'Left ←',   option: 'left'   },
          { label: 'Right →',  option: 'right'  },
          { label: 'Top ↑',    option: 'top'    },
          { label: 'Bottom ↓', option: 'bottom' },
          { label: 'None',     option: 'none'   },
        ],
      },
      { itemType: 'separator' },
      {
        itemType: 'dropdown',
        propertyName: 'size',
        tooltip: 'Size',
        selectedOption: size,
        options: [
          { label: 'Small',  option: 'small'  },
          { label: 'Medium', option: 'medium' },
          { label: 'Large',  option: 'large'  },
        ],
      },
      { itemType: 'separator' },
      {
        itemType: 'action',
        propertyName: 'addText',
        tooltip: 'Add text layer',
        icon: addTextIcon,
      },
    ],
    ({ propertyName, propertyValue }) => {
      if      (propertyName === 'noteState')     setNoteState(propertyValue as NoteState);
      else if (propertyName === 'direction')     setDirection(propertyValue as Direction);
      else if (propertyName === 'connectorSide') setConnectorSide(propertyValue as ConnectorSide);
      else if (propertyName === 'size')          setSize(propertyValue as WidgetSize);
      else if (propertyName === 'addText') {
        const isRTL  = direction === 'rtl';
        const accent = STATE_CONFIGS[noteState].accentColor;
        const width  = SIZE_WIDTHS[size];
        waitForTask(() => createCompanionTextNode(widgetNodeId, width, isRTL, accent));
      }
    },
  );

  // ── Derived values ────────────────────────────────────────────────
  const config      = STATE_CONFIGS[noteState];
  const widgetWidth = SIZE_WIDTHS[size];
  const isRTL       = direction === 'rtl';
  const fontFamily  = isRTL ? RTL_FONT : LTR_FONT;
  const textAlign   = (isRTL ? 'right' : 'left') as 'left' | 'right';
  const rowDir      = (isRTL ? 'horizontal-reverse' : 'horizontal') as 'horizontal' | 'horizontal-reverse';
  const accent      = config.accentColor;
  const initials    = getInitials(authorName || 'UN');

  // ── Render ────────────────────────────────────────────────────────
  return (
    <AutoLayout
      direction="vertical"
      width={widgetWidth}
      fill="#FFFFFF"
      cornerRadius={16}
      stroke={accent}
      strokeWidth={2}
      effect={[{
        type: 'drop-shadow',
        color: { r: 0, g: 0, b: 0, a: 0.10 },
        offset: { x: 0, y: 4 },
        blur: 16,
        spread: 0,
      }]}
    >
      {/* Header: emoji + state label + date */}
      <AutoLayout
        direction={rowDir}
        width="fill-parent"
        verticalAlignItems="center"
        padding={{ top: 14, bottom: 14, left: 16, right: 16 }}
        spacing={10}
      >
        <Text fontSize={22}>
          {config.emoji}
        </Text>
        <Text
          fontFamily={fontFamily}
          fontSize={18}
          fontWeight="bold"
          fill="#1A1A1A"
          width="fill-parent"
          textAlignHorizontal={textAlign}
        >
          {isRTL ? config.labelAr : config.labelEn}
        </Text>
        <Text
          fontFamily="Inter"
          fontSize={11}
          fill="#999999"
        >
          {createdAt}
        </Text>
      </AutoLayout>

      {/* Divider */}
      <AutoLayout
        width="fill-parent"
        height={1}
        fill={hexToRgba(accent, 0.3)}
      />

      {/* Body — placeholder that the companion text node overlays */}
      <AutoLayout
        direction="vertical"
        width="fill-parent"
        padding={{ top: 12, bottom: 12, left: 14, right: 14 }}
      >
        <AutoLayout
          direction="vertical"
          width="fill-parent"
          minHeight={80}
          padding={12}
          stroke={hexToRgba(accent, 0.35)}
          strokeWidth={1.5}
          cornerRadius={8}
          fill="#FAFAFA"
          horizontalAlignItems="center"
          verticalAlignItems="center"
        >
          <Text
            fontFamily={fontFamily}
            fontSize={11}
            fill="#CCCCCC"
            textAlignHorizontal="center"
          >
            {isRTL
              ? '← انقر مرتين على النص لتعديله'
              : 'Double-click text to edit →'}
          </Text>
        </AutoLayout>
      </AutoLayout>

      {/* Footer: pill with initials avatar + author name */}
      <AutoLayout
        direction={rowDir}
        width="fill-parent"
        verticalAlignItems="center"
        padding={{ top: 4, bottom: 14, left: 14, right: 14 }}
      >
        <AutoLayout
          direction="horizontal"
          verticalAlignItems="center"
          spacing={8}
          padding={{ top: 5, bottom: 5, left: 8, right: 12 }}
          fill={hexToRgba(accent, 0.12)}
          cornerRadius={99}
        >
          {/* Initials circle */}
          <AutoLayout
            direction="horizontal"
            width={24}
            height={24}
            cornerRadius={12}
            fill={accent}
            horizontalAlignItems="center"
            verticalAlignItems="center"
          >
            <Text
              fontFamily="Inter"
              fontSize={9}
              fontWeight="bold"
              fill="#FFFFFF"
              textAlignHorizontal="center"
            >
              {initials}
            </Text>
          </AutoLayout>
          {/* Author name */}
          <Text
            fontFamily={fontFamily}
            fontSize={12}
            fill="#444444"
          >
            {authorName || 'User Name'}
          </Text>
        </AutoLayout>
      </AutoLayout>
    </AutoLayout>
  );
}

widget.register(NotesWidget);
