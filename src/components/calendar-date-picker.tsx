import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useMemo, useState } from 'react';
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native';

interface CalendarDatePickerProps {
  value: string;
  onChange: (value: string) => void;
}

const months = [
  'Siječanj',
  'Veljača',
  'Ožujak',
  'Travanj',
  'Svibanj',
  'Lipanj',
  'Srpanj',
  'Kolovoz',
  'Rujan',
  'Listopad',
  'Studeni',
  'Prosinac',
];
const weekdays = ['Po', 'Ut', 'Sr', 'Če', 'Pe', 'Su', 'Ne'];

const parseDate = (value: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? date
    : null;
};

const formatDate = (year: number, month: number, day: number): string =>
  `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

export function CalendarDatePicker({ value, onChange }: CalendarDatePickerProps) {
  const theme = useTheme();
  const [visible, setVisible] = useState(false);
  const initialDate = parseDate(value) ?? new Date();
  const [year, setYear] = useState(initialDate.getUTCFullYear());
  const [month, setMonth] = useState(initialDate.getUTCMonth());

  const openCalendar = () => {
    const date = parseDate(value) ?? new Date();
    setYear(date.getUTCFullYear());
    setMonth(date.getUTCMonth());
    setVisible(true);
  };

  const days = useMemo(() => {
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const mondayFirstOffset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
    return [
      ...Array.from({ length: mondayFirstOffset }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];
  }, [month, year]);

  const changeMonth = (amount: number) => {
    const date = new Date(Date.UTC(year, month + amount, 1));
    setYear(date.getUTCFullYear());
    setMonth(date.getUTCMonth());
  };

  const selectedDate = parseDate(value);

  return (
    <>
      <TouchableOpacity
        style={[
          styles.dateButton,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.backgroundSelected,
          },
        ]}
        onPress={openCalendar}
        accessibilityRole="button"
        accessibilityLabel="Odaberi datum početka"
      >
        <ThemedText style={styles.dateText}>{value || 'Odaberi datum'}</ThemedText>
        <ThemedText style={[styles.calendarIcon, { color: theme.primaryStrong }]}>▦</ThemedText>
      </TouchableOpacity>

      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <ThemedView style={styles.calendar}>
            <View style={styles.header}>
              <ThemedText type="subtitle" style={styles.title}>Odaberi datum</ThemedText>
              <TouchableOpacity onPress={() => setVisible(false)} accessibilityLabel="Zatvori kalendar">
                <ThemedText style={styles.closeText}>✕</ThemedText>
              </TouchableOpacity>
            </View>
            <View style={styles.monthHeader}>
              <TouchableOpacity
                style={styles.monthNav}
                onPress={() => changeMonth(-1)}
                accessibilityLabel="Prethodni mjesec"
              >
                <ThemedText style={[styles.navText, { color: theme.primaryStrong }]}>‹</ThemedText>
              </TouchableOpacity>
              <ThemedText style={styles.monthTitle}>{months[month]} {year}</ThemedText>
              <TouchableOpacity
                style={styles.monthNav}
                onPress={() => changeMonth(1)}
                accessibilityLabel="Sljedeći mjesec"
              >
                <ThemedText style={[styles.navText, { color: theme.primaryStrong }]}>›</ThemedText>
              </TouchableOpacity>
            </View>
            <View style={styles.grid}>
              {weekdays.map((weekday) => (
                <View key={weekday} style={styles.dayCell}>
                  <ThemedText style={styles.weekday}>{weekday}</ThemedText>
                </View>
              ))}
              {days.map((day, index) => {
                if (day === null) return <View key={`empty-${index}`} style={styles.dayCell} />;
                const dateValue = formatDate(year, month, day);
                const selected =
                  selectedDate?.getUTCFullYear() === year
                  && selectedDate.getUTCMonth() === month
                  && selectedDate.getUTCDate() === day;
                return (
                  <TouchableOpacity
                    key={dateValue}
                    style={[
                      styles.dayCell,
                      styles.dayButton,
                      selected ? { backgroundColor: theme.primaryStrong } : null,
                    ]}
                    onPress={() => {
                      onChange(dateValue);
                      setVisible(false);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${day} ${months[month]} ${year}`}
                    accessibilityState={{ selected }}
                  >
                    <ThemedText
                      style={[
                        styles.dayText,
                        selected ? { color: theme.onPrimary, fontWeight: '700' } : null,
                      ]}
                    >
                      {day}
                    </ThemedText>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setVisible(false)}>
              <ThemedText style={[styles.cancelText, { color: theme.primaryStrong }]}>Odustani</ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  dateButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
  },
  dateText: {
    fontSize: 16,
  },
  calendarIcon: {
    fontSize: 20,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  calendar: {
    width: '100%',
    maxWidth: 380,
    padding: Spacing.four,
    borderRadius: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeText: {
    fontSize: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two,
  },
  monthNav: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 30,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    fontSize: 12,
    fontWeight: '700',
    opacity: 0.6,
  },
  dayButton: {
    borderRadius: 22,
  },
  dayText: {
    fontSize: 15,
  },
  cancelButton: {
    alignSelf: 'flex-end',
    marginTop: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  cancelText: {
    fontWeight: '700',
  },
});
