import React, { useState, useEffect } from 'react'
import { Text, StyleSheet, View, TouchableOpacity } from 'react-native'
import CustomText from './CustomText';
import { Icon, InlineIcon } from '@iconify/react';
import crossCircled from '@iconify/icons-radix-icons/cross-circled';
import Colors from '../../constants/Colors';
import CloseIcon from '../../assets/images/ic_close_black.svg'
import AddIcon from '../../assets/images/ic_add_black.svg'

const CountryChips = ( {countryData, selectedCountry, setSelectedCountry, style, onPress}) => {


    const selectCountry = () => {
        const countryTemp = [...selectedCountry]
        if (countryTemp.includes(countryData)) {
            var index = countryTemp.indexOf(countryData);
            if (index !== -1) {
                countryTemp.splice(index, 1);
            }
        } else {
            countryTemp.push(countryData)
        }
        console.log(countryTemp)

        setSelectedCountry(countryTemp)
    }

    return (
        <TouchableOpacity
            style={[selectedCountry.includes(countryData) ? styles.active : styles.inactive, styles.container, style]}
            onPress={onPress ? () => { console.log('pressed'); onPress()} : selectCountry}
            >
            <CustomText>{countryData.name}</CustomText>
            {selectedCountry.includes(countryData) ? <CloseIcon style={{ marginLeft: 10, marginTop: 2 }} /> : <View />}
            {countryData.id == '0' ? <AddIcon style={{marginLeft: 10, marginTop: 2}}/> : <View/>}
        </TouchableOpacity>
    )

}

const styles = StyleSheet.create({
    inactive: {
        borderWidth: 1,
        backgroundColor: 'white'
    },
    active: {
        borderWidth: 0,
        backgroundColor: Colors.secondary
    },
    container: {
        borderRadius: 24,
        borderColor: 'black',
        flexDirection: 'row',
        marginTop: 16,
        marginRight: 10,
        paddingHorizontal: 16,
        paddingVertical: 10
    }
})

export default CountryChips