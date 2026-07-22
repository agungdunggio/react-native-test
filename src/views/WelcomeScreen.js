import React from 'react'
import { View, StatusBar, StyleSheet, SafeAreaView, Image, Text } from 'react-native'
import Colors from '../constants/Colors';
import CustomText from '../components/atoms/CustomText';
import translate from '../locales/translate'
import { Platform } from '@unimodules/core';
import CustomButton from '../components/atoms/CustomButton';

const WelcomeScreen = (props) => {

    return (
        <>
            <SafeAreaView style={{ flex: 0, backgroundColor: Colors.secondary }} />
            <SafeAreaView style={{ flex: 1, backgroundColor: Colors.primary }}>
                <StatusBar backgroundColor={Colors.secondary} barStyle='dark-content'></StatusBar>
                <Image
                    flex={1}
                    source={require('../assets/images/img_aanzfta_map.png')}
                    style={{ width: '100%', marginTop: '22%' }}
                    resizeMode='cover' />
                <View style={{ flex: 1, backgroundColor: 'white', padding: 16 }}>
                    <Text style={{flex: 1}}>
                        <CustomText style={{ fontWeight: 'bold' }}>{translate('the_aanzfta_tarrif_finder')}</CustomText>
                        <CustomText>{translate('top_desc')}</CustomText>
                        <CustomText style={{ fontWeight: 'bold' }}>{translate('aanzfta')}</CustomText>
                        <CustomText>{translate('top_desc_2')}</CustomText>
                        <CustomText style={{ fontWeight: 'bold' }}>{translate('start_your_search_here')}</CustomText>
                    </Text>
                    <CustomButton 
                        types='primary' 
                        title={translate('start_search')}
                        onPress={() => props.navigation.navigate('Home')}/>
                </View>
                <View style={style.bottomContainer}>
                    <Image
                        source={require('../assets/images/img_footer_1.png')} />

                    <Image
                        source={require('../assets/images/img_footer_2.png')} />

                    <Image
                        source={require('../assets/images/img_footer_3.png')} />
                </View>
                <View style={style.topContainer}>
                    <Image
                        source={require('../assets/images/img_top_logo.png')}
                        style={{ width: 196, height: 47 }} />
                    <CustomText style={{ marginTop: 10 }}>{translate('tarrif_finder')}</CustomText>
                </View>
            </SafeAreaView>
        </>
    )
}

export default WelcomeScreen

const style = StyleSheet.create({
    topContainer: {
        height: '15%',
        width: '100%',
        position: 'absolute',
        elevation: 20,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20
    },
    mainContainer: {
        flex: 1,
        backgroundColor: 'white'
    },
    bottomContainer: {
        marginHorizontal: 16,
        marginVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    }
})