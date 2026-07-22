/* eslint-disable prettier/prettier */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from 'react-native-elements';
import Colors from '../../constants/Colors';

const CustomButton = ({containerStyle, icon, types, title, onPress, style}) => {
    return (
        <View style={containerStyle}>
            <Button
                title={title}
                onPress={onPress}
                style={style}
                iconContainerStyle={{ marginRight: 10, paddingRight: 10, width: 2 }}
                icon={icon ? icon : null}
                disabledTitleStyle={{ ...styles.disbledTitle }}
                disabledStyle={{ ...styles.buttonDisabled }}
                buttonStyle={types == "primary" ? styles.primary : styles.secondary}
                titleStyle={types == "primary" ? styles.titlePrimary : styles.titleSecondary}
            />
        </View>
    )
};

const styles = StyleSheet.create({
    primary: {
        borderRadius: 24,
        borderWidth: 1,
        height: 50,
        left: 0,
        right: 0,
        backgroundColor: Colors.primary,
    },
    secondary: {
        borderRadius: 24,
        borderWidth: 1,
        borderColor: Colors.primary,
        height: 50,
        backgroundColor: 'white',
    },
    buttonDisabled: {
        borderRadius: 12,
        borderWidth: 1,
        backgroundColor: Colors.greyLight,
        borderColor: Colors.greyLight,
    },
    titlePrimary: {
        marginHorizontal: 10,
        fontSize: 18,
        fontFamily: 'Lato-Bold'
    },
    titleSecondary: {
        fontSize: 18,
        fontFamily: 'Lato-Bold',
        color: '#1644BD'
    },
    disbledTitle: {
        fontFamily: 'roboto-bold',
        fontSize: 14,
        color: 'white'
    }
});

export default CustomButton

