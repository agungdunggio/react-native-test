/* eslint-disable prettier/prettier */
import React from 'react';
import {StyleSheet, View, Text} from 'react-native';
import {Button} from 'react-native-elements';
import Colors from '../../constants/Colors';

const CustomText = ({children, style}) => {
  return (
      <Text style={[{fontFamily: 'Lato-Regular'}, style]}>{children}</Text>
  );
};

export default CustomText;
