import React from 'react'
import { View, TouchableOpacity, Text } from 'react-native';
import CustomText from '../../components/atoms/CustomText'
import CountryChips from '../../components/atoms/CountryChips';
import translate from '../../locales/translate';
import Colors from '../../constants/Colors';

const CountryList = ({data, selectedCountry, setSelectedCountry, style}) => {

    const isAllSelected = () => {
        return selectedCountry.length == data.length
    }

    const selectAllCountry = () => {
        setSelectedCountry(data)
    }

    const deselectAllCountry = () => {
        setSelectedCountry([])
    }



    return (
        <View style={style}>
            <View style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
                <CustomText>{translate('select_importing_country')}<Text style={{ color: 'red' }}>*</Text></CustomText>
                <TouchableOpacity
                    onPress={!isAllSelected() ? selectAllCountry : deselectAllCountry}
                >
                    <CustomText style={{textDecorationLine: 'underline', color: Colors.blueStroke}}>{!isAllSelected() ? translate('select_all') : translate('deselect_all')}</CustomText>
                </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {data.map((item, index) => {
                    return (
                        <CountryChips
                            key={item.id}
                            countryData={item}
                            selectedCountry={selectedCountry}
                            setSelectedCountry={setSelectedCountry} />
                    )
                })}
            </View>
        </View>
    )
}

export default CountryList