import React, { useState, useEffect } from 'react'
import { View, SafeAreaView, StyleSheet, Text, FlatList, TextInput, TouchableOpacity } from 'react-native';
import ArrowBack from '../assets/images/ic_arrow_back.svg';
import CloseButton from '../assets/images/ic_close_black.svg';
import CustomText from '../components/atoms/CustomText';
import translate from '../locales/translate';
import { searchTarrif } from '../services/tarrif';
import { ShimmerPlaceholder, shimmerStyle, SearchShimmer } from '../components/atoms/shimmer/Shimmer';
import { dummySearch } from '../services/dummy';
import { showDialog } from '../actions/commonActions';


const SearchScreen = ({ navigation, route }) => {

    const [search, setSearch] = useState('')
    const [isLoading, setLoading] = useState(false)
    const [data, setData] = useState([])


    const goBack = () => {
        navigation.pop()
    }

    const onChangeText = async (text) => {
        setSearch(text)
        setLoading(true)
    }

    const doSearch = () => {

        setData(dummySearch)

        searchTarrif({
            q: search,
            country_id: route.params.selectedCountry.map(item => item.id)
        })
            .then(data => {
                setLoading(false)
                setData(data)
            })
            .catch(error => {
                setLoading(false)
                // showDialog(error.message)
                console.log(error.message)
            })

    }

    useEffect(() => {
        const t = setTimeout(() => {
            if (search !== '') doSearch()
        }, 1000);

        return () => {
            clearTimeout(t)
        }
    }, [search])


    const onListPressed = (item) => {
        navigation.navigate({
            name: 'Home',
            params: { data: item },
            merge: true
        })
    }

    const List = ({ item, index }) => {
        return (
            <TouchableOpacity
                onPress={() => onListPressed(item)}
            >
                <View style={style.listContainer}>
                    <CustomText>{item.hs_code}</CustomText>
                    <CustomText style={{ marginTop: 10 }}>{item.description}</CustomText>
                </View>
            </TouchableOpacity>
        )
    }

    return (
        <SafeAreaView style={style.mainContainer}>
            <View style={{ overflow: 'hidden', paddingBottom: 5 }}>
                <View style={style.topContainer}>
                    <TouchableOpacity
                        style={{ padding: 10 }}
                        onPress={goBack}>
                        <ArrowBack />
                    </TouchableOpacity>
                    <View style={{ flex: 1, paddingRight: 16 }}>
                        <CustomText>{translate('enter_hs_code_title')}<Text style={{ color: 'red' }}>*</Text></CustomText>
                        <View style={style.inputContainer}>
                            <TextInput
                                onChangeText={onChangeText}
                                value={search}
                                placeholder={translate('enter_hs_code_desc')}
                                style={style.textInput}
                            />
                            <TouchableOpacity
                                onPress={() => setSearch('')}
                            >
                                <CloseButton width={24} height={24} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>

            {
                search !== '' ?
                    <View style={style.bottomContainer}>
                        {data.length > 0 && !isLoading ?
                            <CustomText>{translate('showing_result')}<CustomText style={{ fontWeight: 'bold' }}>{search}</CustomText><CustomText>{translate('on_aanzfta')}</CustomText></CustomText>
                            :
                            <View />
                        }
                        <FlatList
                            style={{ marginTop: 10 }}
                            data={data}
                            keyExtractor={item => item.id}
                            renderItem={({ item, index }) => (
                                <View>
                                    {
                                        isLoading ? <SearchShimmer /> :
                                            <List item={item} index={index} />
                                    }
                                </View>

                            )}
                        />
                    </View> 
                    :
                    <View/>
            }
        </SafeAreaView>
    )
}

const style = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: 'white'
    },
    topContainer: {
        alignItems: 'center',
        backgroundColor: 'white',
        flexDirection: 'row',
        paddingVertical: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 5
    },
    bottomContainer: {
        margin: 16
    },
    inputContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderColor: 'gray'
    },
    textInput: {
        flex: 1,
        paddingRight: 10,
        paddingLeft: 0,
        paddingVertical: 0,
        backgroundColor: '#fff',
        color: '#424242',
    },
    listContainer: {
        flex: 1,
        borderRadius: 10,
        marginBottom: 16,
        padding: 10,
        backgroundColor: 'rgba(178, 178, 178, 0.2)',
    }
})

export default SearchScreen