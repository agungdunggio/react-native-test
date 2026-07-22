import React from 'react'
import { View, TextInput, Text } from 'react-native';
import CustomText from './CustomText';

const CustomInput = ({type, title, placeholder, error, value, containerStyle, onChangeText}) => {

    const onTextChange = (text) => {
        let isValid  = false
        if (type === 'email') {
            let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w\w+)+$/;
            if (reg.test(text) === true) {
                isValid = true
            }
        }

        onChangeText(type, text, isValid)
    }

    return (
        <View style={containerStyle}>
                <CustomText>{title}<Text style={{ color: 'red' }}>*</Text></CustomText>
                <TextInput
                    value={value}
                    onChangeText={onTextChange}
                    placeholder={placeholder}
                    containerStyle={{ margin: 0, borderWidth: 1 }}
                    style={{ borderBottomWidth: 1, borderBottomColor: 'gray', paddingVertical: 10 }}
                    inputStyle={{ margin: 0, borderColor: 'black', borderBottomWidth: 1 }} />
                {
                    error ? <CustomText style={{color: 'red'}}>{error}</CustomText> : <View/>
                }
        </View>
    )
}

export default CustomInput


