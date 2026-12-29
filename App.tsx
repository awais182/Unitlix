import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Alert,
  BackHandler,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  convertValue,
  Unit,
  UnitCategory,
  UNIT_CATEGORIES,
} from './src/unitConverter';

type Tab = 'Convert' | 'Quick' | 'Settings';
type PickerTarget = 'from' | 'to' | null;
type Theme = 'light' | 'dark';
type Detail = 'about' | 'privacy' | 'rate' | null;
type QuickConversion = {
  category: UnitCategory;
  fromUnit: Unit;
  toUnit: Unit;
};

const APPLICATION_ID = 'com.shahzaindevelopmentstudio.allunitconvertortool';

const CATEGORY_IDS = [
  'length',
  'weight',
  'temperature',
  'volume',
  'area',
  'speed',
];

const UNIT_IDS: Record<string, string[]> = {
  length: ['m', 'km', 'cm', 'ft', 'in', 'mi'],
  weight: ['kg', 'g', 'lb', 'oz'],
  temperature: ['c', 'f', 'k'],
  volume: ['l', 'ml', 'gal', 'cup'],
  area: ['m2', 'ft2', 'acre'],
  speed: ['kmh', 'mph', 'ms'],
};

const CATEGORIES = CATEGORY_IDS.map(id => {
  const category = UNIT_CATEGORIES.find(item => item.id === id);
  if (!category) {
    throw new Error(`Missing unit category: ${id}`);
  }
  return category;
});

const QUICK_CONVERSION_IDS = [
  { category: 'length', from: 'km', to: 'mi' },
  { category: 'weight', from: 'kg', to: 'lb' },
  { category: 'temperature', from: 'c', to: 'f' },
  { category: 'volume', from: 'l', to: 'cup' },
] as const;

const QUICK_CONVERSIONS: QuickConversion[] = QUICK_CONVERSION_IDS.map(
  ({ category: categoryId, from, to }) => {
    const category = CATEGORIES.find(item => item.id === categoryId);
    if (!category) {
      throw new Error(`Missing quick conversion category: ${categoryId}`);
    }
    return {
      category,
      fromUnit: getUnit(category, from),
      toUnit: getUnit(category, to),
    };
  },
);

const LIGHT_COLORS = {
  background: '#F6F5F1',
  surface: '#FFFFFF',
  ink: '#242923',
  muted: '#777D75',
  line: '#E5E5DF',
  accent: '#426A52',
  accentWash: '#EAF0EA',
  result: '#F0F2ED',
  overlay: 'rgba(25, 30, 25, 0.38)',
};

const DARK_COLORS: typeof LIGHT_COLORS = {
  background: '#151915',
  surface: '#202620',
  ink: '#EEF1EC',
  muted: '#A0AAA0',
  line: '#384138',
  accent: '#A4C6A7',
  accentWash: '#2C3B2E',
  result: '#282F29',
  overlay: 'rgba(0, 0, 0, 0.68)',
};

type Palette = typeof LIGHT_COLORS;

function App() {
  return (
    <SafeAreaProvider>
      <UnitlixApp />
    </SafeAreaProvider>
  );
}

function UnitlixApp() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Convert');
  const [theme, setTheme] = useState<Theme>('light');
  const [detail, setDetail] = useState<Detail>(null);
  const [category, setCategory] = useState<UnitCategory>(CATEGORIES[0]);
  const [amount, setAmount] = useState('1');
  const [fromUnit, setFromUnit] = useState<Unit>(
    getVisibleUnits(CATEGORIES[0])[0],
  );
  const [toUnit, setToUnit] = useState<Unit>(getVisibleUnits(CATEGORIES[0])[1]);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>(null);
  const palette = theme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
  const styles = createStyles(palette);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (detail) {
          setDetail(null);
          return true;
        }
        if (pickerTarget) {
          setPickerTarget(null);
          return true;
        }
        if (tab !== 'Convert') {
          setTab('Convert');
          return true;
        }
        return false;
      },
    );
    return () => subscription.remove();
  }, [detail, pickerTarget, tab]);

  const result = useMemo(() => {
    if (amount.trim() === '') {
      return '';
    }
    const value = Number(amount);
    if (!Number.isFinite(value)) {
      return '';
    }
    return formatNumber(convertValue(value, category, fromUnit.id, toUnit.id));
  }, [amount, category, fromUnit, toUnit]);

  const selectCategory = (nextCategory: UnitCategory) => {
    const units = getVisibleUnits(nextCategory);
    setCategory(nextCategory);
    setFromUnit(units[0]);
    setToUnit(units[1]);
  };

  const selectQuickConversion = ({
    category: nextCategory,
    fromUnit: nextFromUnit,
    toUnit: nextToUnit,
  }: QuickConversion) => {
    setCategory(nextCategory);
    setFromUnit(nextFromUnit);
    setToUnit(nextToUnit);
    setAmount('1');
    setTab('Convert');
  };

  const openPicker = (target: Exclude<PickerTarget, null>) => {
    setPickerTarget(target);
  };

  return (
    <AppStylesContext.Provider value={styles}>
      <View style={styles.app}>
        <StatusBar
          barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
        />
        <View
          style={{ height: insets.top, backgroundColor: palette.background }}
        />
        <View style={styles.topBar}>
          {detail !== null && (
            <Pressable
              accessibilityLabel="Back to settings"
              accessibilityRole="button"
              onPress={() => setDetail(null)}
              style={styles.backButton}
            >
              <Text style={styles.backText}>‹</Text>
            </Pressable>
          )}
          <Text style={styles.wordmark}>unitlix</Text>
          <Text style={styles.topBarNote}>
            {detail ? detail.toUpperCase() : 'UNIT CONVERTER'}
          </Text>
        </View>

        <View style={styles.content}>
          {detail !== null ? (
            <DetailScreen
              detail={detail}
              onRate={() => {
                Linking.openURL(
                  `https://play.google.com/store/apps/details?id=${APPLICATION_ID}`,
                ).catch(() => {
                  Alert.alert(
                    'Could not open Google Play',
                    'Please try again later.',
                  );
                });
              }}
            />
          ) : tab === 'Convert' ? (
            <ScrollView
              contentContainerStyle={styles.screen}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.heading}>Convert</Text>
              <Text style={styles.sectionLabel}>CATEGORY</Text>
              <ScrollView
                contentContainerStyle={styles.categoryList}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {CATEGORIES.map(item => {
                  const selected = item.id === category.id;
                  return (
                    <Pressable
                      accessibilityLabel={
                        item.name === 'Mass' ? 'Weight' : item.name
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={item.id}
                      onPress={() => selectCategory(item)}
                      style={[
                        styles.categoryButton,
                        selected && styles.categoryButtonSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          selected && styles.categoryTextSelected,
                        ]}
                      >
                        {item.name === 'Mass' ? 'Weight' : item.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View style={styles.conversionFields}>
                <View>
                  <Text style={styles.sectionLabel}>FROM</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      accessibilityLabel="Value to convert"
                      keyboardType="decimal-pad"
                      onChangeText={value => setAmount(value.replace(',', '.'))}
                      placeholder="0"
                      placeholderTextColor={palette.muted}
                      selectTextOnFocus
                      style={styles.amountInput}
                      value={amount}
                    />
                    <UnitButton
                      onPress={() => openPicker('from')}
                      unit={fromUnit}
                    />
                  </View>
                </View>

                <View style={styles.dividerRow}>
                  <View style={styles.divider} />
                  <Pressable
                    accessibilityLabel="Swap units"
                    accessibilityRole="button"
                    onPress={() => {
                      setFromUnit(toUnit);
                      setToUnit(fromUnit);
                    }}
                    style={({ pressed }) => [
                      styles.swapButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.swapText}>↕</Text>
                  </Pressable>
                </View>

                <View>
                  <Text style={styles.sectionLabel}>RESULT</Text>
                  <View style={styles.inputRow}>
                    <Text
                      accessibilityLabel={`Converted value ${
                        result || 'not available'
                      }`}
                      adjustsFontSizeToFit
                      numberOfLines={1}
                      style={styles.resultValue}
                    >
                      {result || '—'}
                    </Text>
                    <UnitButton
                      onPress={() => openPicker('to')}
                      unit={toUnit}
                    />
                  </View>
                </View>
              </View>
            </ScrollView>
          ) : tab === 'Quick' ? (
            <QuickScreen onSelect={selectQuickConversion} />
          ) : (
            <ScrollView
              contentContainerStyle={styles.screen}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.heading}>Settings</Text>
              <Text style={styles.intro}>Just the essentials.</Text>
              <Text style={styles.settingsLabel}>APPEARANCE</Text>
              <View style={styles.themeOptions}>
                {(['light', 'dark'] as const).map(mode => {
                  const selected = theme === mode;
                  const label = mode === 'light' ? 'Light' : 'Dark';
                  return (
                    <Pressable
                      accessibilityLabel={`Use ${mode} mode`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      key={mode}
                      onPress={() => setTheme(mode)}
                      style={[
                        styles.themeOption,
                        selected && styles.themeOptionSelected,
                      ]}
                      testID={`theme-${mode}`}
                    >
                      <Text
                        style={[
                          styles.themeOptionText,
                          selected && styles.themeOptionTextSelected,
                        ]}
                      >
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.settingsLabel}>ABOUT</Text>
              <SettingsRow
                label="About us"
                onPress={() => setDetail('about')}
              />
              <SettingsRow
                label="Privacy policy"
                onPress={() => setDetail('privacy')}
              />
              <SettingsRow label="Rate us" onPress={() => setDetail('rate')} />
            </ScrollView>
          )}
        </View>

        {detail === null && (
          <View style={styles.bottomBar}>
            {(['Convert', 'Quick', 'Settings'] as const).map(item => {
              const selected = tab === item;
              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  key={item}
                  onPress={() => setTab(item)}
                  style={styles.tabButton}
                  testID={`tab-${item.toLowerCase()}`}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      selected && styles.tabLabelSelected,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
        <View
          style={{ height: insets.bottom, backgroundColor: palette.surface }}
        />

        <Modal
          animationType="slide"
          onRequestClose={() => setPickerTarget(null)}
          transparent
          visible={pickerTarget !== null}
        >
          <UnitPicker
            category={category}
            onClose={() => setPickerTarget(null)}
            onSelect={unit => {
              if (pickerTarget === 'from') {
                setFromUnit(unit);
              } else if (pickerTarget === 'to') {
                setToUnit(unit);
              }
              setPickerTarget(null);
            }}
            selectedUnit={pickerTarget === 'from' ? fromUnit : toUnit}
          />
        </Modal>
      </View>
    </AppStylesContext.Provider>
  );
}

function QuickScreen({ onSelect }: { onSelect: (conversion: QuickConversion) => void }) {
  const styles = useAppStyles();
  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Quick conversions</Text>
      <Text style={styles.intro}>A few useful ones, ready to go.</Text>
      <View style={styles.quickList}>
        {QUICK_CONVERSIONS.map(conversion => {
          const { category, fromUnit, toUnit } = conversion;
          const result = formatNumber(
            convertValue(1, category, fromUnit.id, toUnit.id),
          );
          const categoryName = category.name === 'Mass' ? 'Weight' : category.name;
          return (
            <Pressable
              accessibilityLabel={`Use ${fromUnit.name} to ${toUnit.name} quick conversion`}
              accessibilityRole="button"
              key={`${category.id}-${fromUnit.id}-${toUnit.id}`}
              onPress={() => onSelect(conversion)}
              style={({ pressed }) => [
                styles.quickRow,
                pressed && styles.pressed,
              ]}
              testID={`quick-${fromUnit.id}-to-${toUnit.id}`}
            >
              <View style={styles.quickCopy}>
                <Text style={styles.quickCategory}>{categoryName}</Text>
                <Text style={styles.quickPair}>
                  {`1 ${fromUnit.symbol} → ${result} ${toUnit.symbol}`}
                </Text>
              </View>
              <Text style={styles.settingsRowArrow}>›</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

function DetailScreen({
  detail,
  onRate,
}: {
  detail: Exclude<Detail, null>;
  onRate: () => void;
}) {
  const styles = useAppStyles();
  const title =
    detail === 'about'
      ? 'About Unitlix'
      : detail === 'privacy'
      ? 'Privacy policy'
      : 'Rate Unitlix';
  return (
    <ScrollView
      contentContainerStyle={styles.screen}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>{title}</Text>
      {detail === 'about' ? (
        <View style={styles.detailCopy}>
          <Text style={styles.detailText}>
            Unitlix is a simple unit converter for everyday measurements. Pick a
            category, enter a value, and see the result as you type.
          </Text>
          <Text style={styles.detailText}>
            We built it to make common conversions quick to find and easy to
            read, without getting in the way.
          </Text>
          <Text style={styles.detailText}>
            Made by Shahzaine Development Studio.
          </Text>
        </View>
      ) : detail === 'privacy' ? (
        <View style={styles.detailCopy}>
          <Text style={styles.detailText}>
            Unitlix does not collect or share personal information. Conversion
            values are processed on your device and are not sent to a server.
          </Text>
          <Text style={styles.detailText}>
            The app does not require an account. Your entries are used only to
            calculate the conversion currently on screen.
          </Text>
          <Text style={styles.detailText}>
            Unitlix has no advertising or analytics. This policy may be updated
            if the app’s data practices change.
          </Text>
          <Text style={styles.policyDate}>Effective December 21, 2026</Text>
        </View>
      ) : (
        <View style={styles.rateContent}>
          <Text accessibilityLabel="Five stars" style={styles.ratingStars}>
            ★★★★★
          </Text>
          <Text style={styles.rateMessage}>
            Enjoying Unitlix? A quick rating helps other people find the app.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRate}
            style={({ pressed }) => [
              styles.rateAction,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.rateActionText}>Rate on Google Play</Text>
            <Text style={styles.rateActionArrow}>→</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

function UnitButton({ onPress, unit }: { onPress: () => void; unit: Unit }) {
  const styles = useAppStyles();
  return (
    <Pressable
      accessibilityLabel={`Select ${unit.name}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.unitButton, pressed && styles.pressed]}
    >
      <Text style={styles.unitSymbol}>{unit.symbol}</Text>
      <Text style={styles.unitChevron}>⌄</Text>
    </Pressable>
  );
}

function SettingsRow({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const styles = useAppStyles();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.settingsRow, pressed && styles.pressed]}
    >
      <Text style={styles.settingsRowText}>{label}</Text>
      <Text style={styles.settingsRowArrow}>→</Text>
    </Pressable>
  );
}

function UnitPicker({
  category,
  onClose,
  onSelect,
  selectedUnit,
}: {
  category: UnitCategory;
  onClose: () => void;
  onSelect: (unit: Unit) => void;
  selectedUnit: Unit;
}) {
  const styles = useAppStyles();
  return (
    <View style={styles.modalBackdrop}>
      <Pressable
        accessibilityLabel="Close unit selector"
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.pickerSheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.pickerHeading}>
          <Text style={styles.pickerTitle}>
            Choose {category.name.toLowerCase()} unit
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={styles.closeButton}
          >
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          {getVisibleUnits(category).map(unit => {
            const selected = unit.id === selectedUnit.id;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={unit.id}
                onPress={() => onSelect(unit)}
                style={[
                  styles.unitOption,
                  selected && styles.unitOptionSelected,
                ]}
              >
                <Text style={styles.optionSymbol}>{unit.symbol}</Text>
                <Text style={styles.optionName}>{unit.name}</Text>
                {selected && <Text style={styles.selectedMark}>✓</Text>}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

function getVisibleUnits(category: UnitCategory) {
  const ids = UNIT_IDS[category.id];
  if (!ids) {
    throw new Error(`No everyday units configured for ${category.name}.`);
  }
  return ids.map(id => {
    const unit = category.units.find(item => item.id === id);
    if (!unit) {
      throw new Error(`Missing ${id} unit in ${category.name}.`);
    }
    return unit;
  });
}

function getUnit(category: UnitCategory, id: string) {
  const unit = category.units.find(item => item.id === id);
  if (!unit) {
    throw new Error(`Missing ${id} unit in ${category.name}.`);
  }
  return unit;
}

function formatNumber(value: number) {
  if (!Number.isFinite(value)) {
    return '—';
  }
  if (value !== 0 && (Math.abs(value) >= 1e12 || Math.abs(value) < 1e-6)) {
    return value.toExponential(7);
  }
  return Number(value.toPrecision(8)).toLocaleString('en-US', {
    maximumFractionDigits: 8,
    useGrouping: false,
  });
}

function createStyles(COLORS: Palette) {
  return StyleSheet.create({
    app: {
      backgroundColor: COLORS.background,
      flex: 1,
    },
    topBar: {
      alignItems: 'center',
      borderBottomColor: COLORS.line,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      height: 54,
      justifyContent: 'space-between',
      paddingHorizontal: 22,
    },
    backButton: {
      alignItems: 'center',
      height: 36,
      justifyContent: 'center',
      marginRight: 8,
      width: 28,
    },
    backText: {
      color: COLORS.ink,
      fontSize: 30,
      lineHeight: 34,
    },
    wordmark: {
      color: COLORS.ink,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -1,
    },
    topBarNote: {
      color: COLORS.muted,
      fontSize: 9,
      fontWeight: '600',
      letterSpacing: 1.3,
    },
    content: {
      flex: 1,
    },
    screen: {
      paddingBottom: 28,
      paddingHorizontal: 22,
      paddingTop: 32,
    },
    heading: {
      color: COLORS.ink,
      fontSize: 34,
      fontWeight: '600',
      letterSpacing: -1.3,
    },
    intro: {
      color: COLORS.muted,
      fontSize: 14,
      marginTop: 5,
    },
    sectionLabel: {
      color: COLORS.muted,
      fontSize: 10,
      fontWeight: '600',
      letterSpacing: 1.1,
      marginBottom: 4,
    },
    categoryList: {
      flexDirection: 'row',
      paddingBottom: 12,
      paddingTop: 6,
    },
    categoryButton: {
      borderBottomColor: 'transparent',
      borderBottomWidth: 2,
      marginRight: 20,
      paddingHorizontal: 2,
      paddingVertical: 8,
    },
    categoryButtonSelected: {
      borderBottomColor: COLORS.accent,
    },
    categoryText: {
      color: COLORS.muted,
      fontSize: 14,
    },
    categoryTextSelected: {
      color: COLORS.ink,
      fontWeight: '600',
    },
    conversionFields: {
      marginTop: 28,
    },
    inputRow: {
      alignItems: 'center',
      borderBottomColor: COLORS.line,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      minHeight: 72,
    },
    amountInput: {
      color: COLORS.ink,
      flex: 1,
      fontSize: 38,
      fontWeight: '500',
      includeFontPadding: false,
      paddingHorizontal: 0,
      paddingVertical: 6,
    },
    unitButton: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginLeft: 8,
      minWidth: 64,
      paddingHorizontal: 2,
      paddingVertical: 10,
    },
    unitSymbol: {
      color: COLORS.ink,
      fontSize: 14,
      fontWeight: '600',
    },
    unitChevron: {
      color: COLORS.muted,
      fontSize: 13,
      marginLeft: 8,
    },
    dividerRow: {
      alignItems: 'center',
      flexDirection: 'row',
      marginVertical: 12,
    },
    divider: {
      backgroundColor: COLORS.line,
      flex: 1,
      height: StyleSheet.hairlineWidth,
    },
    swapButton: {
      alignItems: 'center',
      height: 32,
      justifyContent: 'center',
      marginHorizontal: 10,
      width: 32,
    },
    swapText: {
      color: COLORS.accent,
      fontSize: 18,
    },
    resultBox: {
      marginTop: 2,
    },
    resultValue: {
      color: COLORS.accent,
      flex: 1,
      fontSize: 38,
      fontWeight: '600',
      includeFontPadding: false,
      paddingVertical: 10,
    },
    bottomBar: {
      alignItems: 'center',
      backgroundColor: COLORS.surface,
      borderTopColor: COLORS.line,
      borderTopWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    tabButton: {
      alignItems: 'center',
      flex: 1,
      minHeight: 40,
      justifyContent: 'center',
    },
    tabLabel: {
      color: COLORS.muted,
      fontSize: 13,
      fontWeight: '500',
    },
    tabLabelSelected: {
      color: COLORS.accent,
      fontWeight: '700',
    },
    settingsLabel: {
      color: COLORS.muted,
      fontSize: 10,
      fontWeight: '600',
      letterSpacing: 1.1,
      marginBottom: 5,
      marginTop: 28,
    },
    themeOptions: {
      backgroundColor: COLORS.result,
      borderRadius: 10,
      flexDirection: 'row',
      marginTop: 10,
      padding: 3,
    },
    themeOption: {
      alignItems: 'center',
      borderRadius: 8,
      flex: 1,
      justifyContent: 'center',
      minHeight: 40,
    },
    themeOptionSelected: {
      backgroundColor: COLORS.accent,
    },
    themeOptionText: {
      color: COLORS.muted,
      fontSize: 13,
      fontWeight: '500',
    },
    themeOptionTextSelected: {
      color: COLORS.surface,
      fontWeight: '700',
    },
    quickList: {
      marginTop: 22,
    },
    quickRow: {
      alignItems: 'center',
      borderBottomColor: COLORS.line,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      justifyContent: 'space-between',
      minHeight: 76,
      paddingVertical: 13,
    },
    quickCopy: {
      flex: 1,
    },
    quickCategory: {
      color: COLORS.muted,
      fontSize: 11,
      marginBottom: 5,
    },
    quickPair: {
      color: COLORS.ink,
      fontSize: 16,
      fontWeight: '500',
    },
    settingsRow: {
      alignItems: 'center',
      borderBottomColor: COLORS.line,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 18,
    },
    settingsRowText: {
      color: COLORS.ink,
      fontSize: 14,
      fontWeight: '500',
    },
    settingsRowArrow: {
      color: COLORS.accent,
      fontSize: 17,
    },
    detailCopy: {
      marginTop: 20,
    },
    detailText: {
      color: COLORS.ink,
      fontSize: 14,
      lineHeight: 22,
      marginBottom: 14,
    },
    policyDate: {
      color: COLORS.muted,
      fontSize: 12,
      marginTop: 4,
    },
    rateContent: {
      alignItems: 'flex-start',
      marginTop: 28,
    },
    ratingStars: {
      color: COLORS.accent,
      fontSize: 28,
      letterSpacing: 4,
    },
    rateMessage: {
      color: COLORS.muted,
      fontSize: 15,
      lineHeight: 23,
      marginTop: 15,
      maxWidth: 300,
    },
    rateAction: {
      alignItems: 'center',
      borderBottomColor: COLORS.line,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 26,
      paddingBottom: 14,
      width: '100%',
    },
    rateActionText: {
      color: COLORS.ink,
      fontSize: 14,
      fontWeight: '600',
    },
    rateActionArrow: {
      color: COLORS.accent,
      fontSize: 18,
    },
    modalBackdrop: {
      backgroundColor: COLORS.overlay,
      flex: 1,
      justifyContent: 'flex-end',
    },
    pickerSheet: {
      backgroundColor: COLORS.surface,
      borderTopLeftRadius: 18,
      borderTopRightRadius: 18,
      maxHeight: '75%',
      paddingBottom: 28,
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    sheetHandle: {
      alignSelf: 'center',
      backgroundColor: COLORS.line,
      borderRadius: 2,
      height: 4,
      marginBottom: 16,
      width: 34,
    },
    pickerHeading: {
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    pickerTitle: {
      color: COLORS.ink,
      fontSize: 17,
      fontWeight: '600',
    },
    closeButton: {
      alignItems: 'center',
      backgroundColor: COLORS.background,
      borderRadius: 15,
      height: 30,
      justifyContent: 'center',
      width: 30,
    },
    closeText: {
      color: COLORS.ink,
      fontSize: 21,
      lineHeight: 24,
    },
    unitOption: {
      alignItems: 'center',
      borderBottomColor: COLORS.line,
      borderBottomWidth: StyleSheet.hairlineWidth,
      flexDirection: 'row',
      paddingHorizontal: 10,
      paddingVertical: 14,
    },
    unitOptionSelected: {
      backgroundColor: COLORS.accentWash,
      borderRadius: 9,
    },
    optionSymbol: {
      color: COLORS.ink,
      fontSize: 15,
      fontWeight: '600',
      width: 70,
    },
    optionName: {
      color: COLORS.muted,
      flex: 1,
      fontSize: 13,
    },
    selectedMark: {
      color: COLORS.accent,
      fontSize: 16,
      fontWeight: '700',
    },
    pressed: {
      opacity: 0.68,
    },
  });
}

const AppStylesContext = createContext<ReturnType<typeof createStyles> | null>(
  null,
);

function useAppStyles() {
  const styles = useContext(AppStylesContext);
  if (!styles) {
    throw new Error('App styles are unavailable outside the app provider.');
  }
  return styles;
}

export default App;
