import React, { useState } from 'react'
import { StyleSheet, View, FlatList } from 'react-native';
import Colors from '../../constants/Colors';
import CustomText from './CustomText';
import { Image } from 'react-native-elements';
import ArrowUp from '../../assets/images/ic_arrow_up.svg';
import ArrowDown from '../../assets/images/ic_arrow_down.svg';
import translate from '../../locales/translate';
import { TouchableOpacity } from 'react-native-gesture-handler';

const TarrifList = ({ data, index}) => {

    const [expandedItem, setExpandedItem] = useState([])

    const expand = (item) => {
        let isExpanded = expandedItem.includes(item);
        if (isExpanded) {
            const newItem = expandedItem.filter((data) => data !== item);
            setExpandedItem(newItem)
        } else {
            const newItem = [item, ...expandedItem];
            setExpandedItem(newItem)
        }

    }

    const Year = ({ item, index, isBorderShowing = true }) => {
        console.log(item.year)
        return (
            <View>
                <View style={style.yearContent}>
                    <CustomText>{item.year}</CustomText>
                    <CustomText>{item.rate}</CustomText>
                </View>
                {
                    isBorderShowing ? <View style={{ height: 1, backgroundColor: Colors.blueStroke, marginHorizontal: 10 }} /> : <View />
                }
            </View>
        )
    }

    return (
        <FlatList
            style={{ marginBottom: 16 }}
            data={data.hs_codes}
            keyExtractor={item => item.hs_code}
            renderItem={({ item, index }) => (
                <View style={style.mainContainer}>
                    <View style={index === 0 ? style.headerRounded : style.header}>
                        <View style={[style.headerContent, {marginBottom: 5}]}>
                            <CustomText style={style.titleWhite}>{item.hs_code}</CustomText>
                            {
                                index <= 0 ?
                                    <View style={{ flexDirection: 'row', alignItems: 'center'}}><Image source={{ uri: 'https://cdn.britannica.com/48/1648-004-A33B72D8/Flag-Indonesia.jpg' }} style={style.flagImage} /><CustomText style={style.titleWhite}>{data.country}</CustomText></View>
                                    : <View />
                            }
                        </View>
                        <View style={style.headerContent}>
                            <CustomText style={{ color: 'white' }}>{item.description}</CustomText>
                            {
                                item.years.length > 2 ? !expandedItem.includes(item) ? <ArrowDown onPress={() => expand(item)} /> : <ArrowUp onPress={() => expand(item)} /> : <View />
                            }
                        </View>
                    </View>
                    <View style={style.yearContainer}>

                        {item.years.map((year, index) => {
                            //showing only 2 of the item if length is more than 2
                            if (!expandedItem.includes(item)) {
                                if (index < 2) {
                                    return (
                                        <Year item={year} index={index} isBorderShowing={index < item.years.length - 1} />
                                    )
                                }
                            } else {
                                return (
                                    <Year item={year} index={index} isBorderShowing={index < item.years.length - 1  } />
                                )
                            }
                        })}

                        {
                            !expandedItem.includes(item) && item.years.length > 2 ? <View style={[style.yearContent, { alignSelf: 'center' }]}>
                                <CustomText>{translate('and_data', { int: item.years.length - 2 })}</CustomText>
                                <TouchableOpacity onPress={() => expand(item)}>
                                    <CustomText style={{ marginLeft: 5, color: Colors.blueStroke, fontWeight: 'bold', textDecorationLine: 'underline' }}>{translate('tap_here_to_see')}</CustomText>
                                </TouchableOpacity>
                            </View> : <View />
                        }
                    </View>

                    <View style={index === data.hs_codes.length - 1 ? style.footerRounded: style.footer }>
                        <CustomText style={{ color: 'white' }}>{item.psr}</CustomText>
                    </View>

                </View>
            )} />
    )
}

const style = StyleSheet.create({
    mainContainer: {
        marginHorizontal: 16
    },
    headerRounded: {
        padding: 10,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        backgroundColor: Colors.primary
    },
    header: {
        padding: 10,
        backgroundColor: Colors.primary
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    titleWhite: {
        color: 'white',
        fontWeight: 'bold'
    },
    yearContainer: {
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: Colors.blueStroke,
        backgroundColor: Colors.ligthBlue
    },
    yearContent: {
        padding: 10,
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    footerRounded: {
        backgroundColor: Colors.footerBlue,
        padding: 8,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 16,
        alignItems: 'center'
    },
    footer: {
        backgroundColor: Colors.footerBlue,
        padding: 8,
        alignItems: 'center'
    },
    flagImage: {
        width: 10,
        height: 10,
        marginRight: 10,
    }

})

export default TarrifList