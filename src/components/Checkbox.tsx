import { View, StyleSheet, TouchableOpacity } from 'react-native';
import React from 'react';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
interface CheckboxProps {
  id: string;
  selected: boolean;
  setSelected: (value: boolean) => void;
}

export default function CheckboxYT({ selected, setSelected }: CheckboxProps) {
  const toggle = () => {
    setSelected(!selected);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.touchable, { backgroundColor: selected ? '#3ebd93' : '#ccc' }]}
        onPress={toggle}
      >
        {selected && (
          <Icon name="check" color="#FFF" size={16} />
        )}
      </TouchableOpacity>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  touchable: {
    height: 20,
    width: 20,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ccc',
  },
});
