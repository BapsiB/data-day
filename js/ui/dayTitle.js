import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useSelectedDate } from '../headerDate';
import CalendarSheet from '../timeline/CalendarComponent';
import Theme from '../theme';
import { longDate, weekday } from '../Utils/dates';
import Icon from './icon';

/*
* The selected day, which opens the calendar.
*/
const DayTitle = ({ small }) => {
  const date = useSelectedDate();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <TouchableOpacity style={styles.container} onPress={() => setIsOpen(true)} activeOpacity={0.5}
        accessibilityRole="button" accessibilityLabel={`${weekday(date)} ${longDate(date)}`} accessibilityHint="opens the calendar">
        <Text style={small ? styles.small : styles.title} numberOfLines={1}>{longDate(date)}</Text>
        <Icon name="down" size={small ? 16 : 20} colour={Theme.inkFaint} weight={2} />
      </TouchableOpacity>
      {isOpen && <CalendarSheet onClose={() => setIsOpen(false)} />}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    height: Theme.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: Theme.fontBold,
    fontSize: 24,
    color: Theme.ink,
  },
  small: {
    fontFamily: Theme.fontBold,
    fontSize: 15,
    color: Theme.ink,
  },
});

export default DayTitle;
