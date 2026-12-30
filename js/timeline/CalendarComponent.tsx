import React, { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { CalendarList, DateData } from 'react-native-calendars';
import DataManager from '../dataManager';
import HeaderDate from '../headerDate';
import Theme from '../theme';
import { isoDay } from '../Utils/dates';

type CalendarSheetProps = {
    onClose: () => void;
};

type MarkedDates = {
    [date: string]: {
        marked?: boolean;
        dotColor?: string;
        selected?: boolean;
    }
}

const calendarTheme = {
    calendarBackground: 'transparent',
    textDayFontFamily: Theme.fontMedium,
    textMonthFontFamily: Theme.fontBold,
    textDayHeaderFontFamily: Theme.fontMedium,
    // Without these the calendar asks for thin letters.
    textDayFontWeight: '500' as const,
    textMonthFontWeight: '600' as const,
    textDayHeaderFontWeight: '500' as const,
    textDayFontSize: 15,
    textMonthFontSize: 17,
    textDayHeaderFontSize: 12,
    monthTextColor: Theme.ink,
    dayTextColor: Theme.ink,
    textSectionTitleColor: Theme.inkSoft,
    todayTextColor: Theme.gold,
    selectedDayBackgroundColor: Theme.ink,
    selectedDayTextColor: '#ffffff',
    dotColor: Theme.gold,
    selectedDotColor: Theme.gold,
};

/*
* The calendar, sliding over the bottom of the screen. The days with answers have a dot.
*/
const CalendarSheet: React.FC<CalendarSheetProps> = ({ onClose }) => {
    const selected = isoDay(HeaderDate.getDate());

    const markedDates = useMemo(() => {
        const marked: MarkedDates = {};
        Object.keys(DataManager.getFilledDates()).forEach((date) => {
            marked[date] = { marked: true, dotColor: Theme.gold };
        });
        marked[selected] = { ...marked[selected], selected: true };
        return marked;
    }, [selected]);

    const pickDay = ({ year, month, day }: DateData) => {
        HeaderDate.setDate(new Date(year, month - 1, day));
        onClose();
    };

    return (
        <Modal animationType="slide" transparent={true} onRequestClose={onClose} statusBarTranslucent={true}>
            <Pressable style={styles.outside} onPress={onClose} accessibilityLabel="close the calendar" />
            <View style={styles.sheet} accessibilityViewIsModal={true}>
                <View style={styles.handle} />
                <CalendarList
                    current={selected}
                    theme={calendarTheme}
                    markedDates={markedDates}
                    onDayPress={pickDay}
                    firstDay={1}
                    pastScrollRange={50}
                    futureScrollRange={50}
                    showScrollIndicator={false}
                />
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    outside: {
        flex: 1,
    },
    sheet: {
        height: '68%',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        backgroundColor: Theme.card,
        overflow: 'hidden',
        boxShadow: '0 -8px 32px rgba(122, 90, 80, 0.18)',
    },
    handle: {
        alignSelf: 'center',
        width: 36,
        height: 4,
        borderRadius: 2,
        marginVertical: 12,
        backgroundColor: Theme.line,
    },
});

export default CalendarSheet;
