import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { View, SafeAreaView, StyleSheet, TouchableOpacity, FlatList, Text, StatusBar, Platform } from 'react-native';
import Colors from '../constants/Colors';
import BackArrow from "../assets/images/ic_arrow_back.svg";
import ExcelIcon from "../assets/images/ic_excel.svg";
import EmailIcon from "../assets/images/ic_email.svg";
import EmailIconWhite from "../assets/images/ic_send_white.svg";
import CloseIcon from "../assets/images/ic_close_black.svg";
import CustomText from '../components/atoms/CustomText';
import translate from '../locales/translate';
import CountryChips from '../components/atoms/CountryChips';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import CountryList from '../components/molecules/CountryList';
import TarrifList from '../components/atoms/TarrifList';
import HandleIcon from '../assets/images/ic_handle.svg';
import CustomInput from '../components/atoms/CustomInput';
import CustomButton from '../components/atoms/CustomButton';
import { dummyTarrif } from '../services/dummy';
import { TarrifShimmer } from '../components/atoms/shimmer/Shimmer';
import { getTarrifDetail } from '../services/tarrif';
import { exportExcel, exportEmail } from '../services/export';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { showLoadingDialog, dismissDialog, showErrorAlert, showSuccessDialog, showDialog } from '../actions/commonActions';
import DialogManager from 'react-native-dialog-component/dist/DialogManager';



const TarrifScreen = ({ navigation, route }) => {

    const countries = [...route.params.countries]
    const selectedData = route.params.data

    const [contentHeightCountry, setContentHeightCountry] = useState(0);
    const [contentHeightEmail, setContentHeightEmail] = useState(0);
    const bottomSheetModalRef = useRef(null);
    const bottomSheetEmail = useRef(null);
    const snapPointsCountry = useMemo(() => [0, contentHeightCountry], [contentHeightCountry]);
    const snapPointsEmail = useMemo(() => [0, contentHeightEmail], [contentHeightEmail]);

    const [selectedCountry, setSelectedCountry] = useState(route.params.state)
    const [index, setIndex] = useState({ email: 2, country: 2 })
    const [expandedItem, setExpandedItem] = useState([])
    const [email, setEmail] = useState({
        value: '',
        isValid: false,
        isChecked: false
    })
    const [isLoading, setLoading] = useState({ tarrif: true, email: false })
    const [data, setData] = useState(dummyTarrif)

    const { bottom: safeBottomArea } = useSafeAreaInsets();


    const expandCountry = useCallback(() => {
        bottomSheetModalRef.current.expand()
        bottomSheetEmail.current.collapse()
        // setIndex({ ...index, country: 1 })
    }, []);

    const expandEmail = useCallback(() => {
        bottomSheetEmail.current.expand()
        bottomSheetModalRef.current.collapse()
        // setIndex({ ...index, email: 1 })
    }, []);

    const updateData = (data) => {
        setData(data)
        console.log('update')
    }

    const onEmailChange = (type, text, isValid) => {
        setEmail({
            ...email,
            value: text,
            isValid: isValid
        })
    }

    const checkValidities = () => {
        setEmail({
            ...email,
            isChecked: true
        })
        console.log(email.isValid)

        return email.isValid
    }

    const onEmailSend = () => {
        if (checkValidities()) {
            sendEmail()
        }
    }

    const checkPermission = () => {
        if (Platform.OS === 'android') {
            request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE).then((result) => {
                if (result == RESULTS.GRANTED) {
                    exportExcelApi()
                }
                else {
                    showDialog(translate('need_file_permission'), false)
                }
            })
        } else {
            exportExcelApi()
        }
    }

    const exportExcelApi = () => {
        showLoadingDialog('Downloading Please Wait')
        exportExcel({
            hs_code: selectedData.hs_code
        })
            .then(responseData => {
                dismissDialog(() => {
                })
                setTimeout(() => {
                    showSuccessDialog(`${translate('file_has_been_saved_to')} ${responseData.fileName}`)
                }, 100)
                console.log(responseData)
            })
            .catch(err => {
                console.log(err)
            })
    }

    const sendEmail = () => {
        setLoading({
            ...isLoading,
            email: true
        })
        exportExcel({})
            .then(responseData => {
                setLoading({
                    ...isLoading,
                    email: false
                })
                bottomSheetEmail.current.collapse()
                showSuccessDialog(translate(`email_sent`))
                console.log(responseData)
            })
            .catch(err => {
                setLoading({
                    ...isLoading,
                    email: false
                })
                showDialog(err.message)
                console.log(err)
            })
    }

    const onCountryClick = (selectedCountry) => {
        setSelectedCountry(selectedCountry)

        getTarrifDetailApi(selectedCountry)
    }

    const getTarrifDetailApi = (selectedCountry) => {
        setLoading({
            ...isLoading,
            tarrif: true
        })
        getTarrifDetail({
            hs_code: selectedData.hs_code,
            country_id: selectedCountry.map(item => item.id)
        })
            .then(data => {
                setLoading({
                    ...isLoading,
                    tarrif: false
                })
                setData(data)

            })
            .catch(err => {
                setLoading({
                    ...isLoading,
                    tarrif: false
                })
            })
    }

    const onCloseSheet = () => {
        setIndex({ email: 2, country: 2 })
    }

    const handleSheetChanges = useCallback((index) => {
        console.log('handleSheetChanges', index);
    }, []);

    const handleOnLayoutCountry = useCallback(
        ({
            nativeEvent: {
                layout: { height },
            },
        }) => {
            setContentHeightCountry(height

            );
        },
        []
    );
    const handleOnLayoutEmail = useCallback(
        ({
            nativeEvent: {
                layout: { height },
            },
        }) => {
            setContentHeightEmail(height);
        },
        []
    );

    useEffect(() => {
        getTarrifDetailApi(selectedCountry)
    }, [])

    const TopContainer = () => {
        return (
            <View style={style.topContainer}>
                <TouchableOpacity
                    style={{ paddingHorizontal: 10 }}
                    onPress={() => navigation.pop()}
                >
                    <BackArrow />
                </TouchableOpacity>
                <View style={{ marginVertical: 16, flex: 1 }}>
                    <CustomText>{translate('showing_data_for')}</CustomText>
                    <CustomText style={{ fontWeight: 'bold' }}>{selectedData.hs_code}</CustomText>
                </View>
                <TouchableOpacity
                    style={{ paddingHorizontal: 10 }}
                    onPress={checkPermission}
                >
                    <ExcelIcon />
                </TouchableOpacity>
                <TouchableOpacity
                    style={{ paddingHorizontal: 10 }}
                    onPress={expandEmail}
                >
                    <EmailIcon />
                </TouchableOpacity>
            </View>
        )
    }

    return (
        <>

            <SafeAreaView style={{ flex: 0, backgroundColor: Colors.secondary }}>
            </SafeAreaView>
            <StatusBar backgroundColor={Colors.secondary} barStyle='dark-content' />
            <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
                <TopContainer />
                <FlatList
                    style={{ flexGrow: 0, paddingBottom: 16 }}
                    data={[{ 'id': '0', 'name': translate('add_country') }, ...selectedCountry]}
                    keyExtractor={item => item.id}
                    horizontal={true}
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        item.id == '0' ?
                            <CountryChips
                                style={{ marginLeft: 16 }}
                                countryData={item}
                                selectedCountry={selectedCountry}
                                setSelectedCountry={onCountryClick}
                                onPress={() => {
                                    expandCountry()
                                }} />
                            :
                            <CountryChips
                                countryData={item}
                                selectedCountry={selectedCountry}
                                setSelectedCountry={onCountryClick}
                            />
                    )}
                />
                <FlatList
                    data={data}
                    extraData={expandedItem}
                    style={{ flex: 1 }}
                    keyExtractor={(item, index) => index}
                    renderItem={({ item, index }) => (
                        <View>
                            {isLoading.tarrif ?
                                <TarrifShimmer isLoading={!isLoading.tarrif} />
                                :
                                <TarrifList data={item} index={index} />

                            }
                        </View>
                    )}
                />
            </SafeAreaView>

            <BottomSheet
                style={style.contentContainerStyle}
                ref={bottomSheetModalRef}
                snapPoints={snapPointsCountry}
                index={0}>

                <BottomSheetView
                    onLayout={handleOnLayoutCountry}
                    style={{ paddingBottom: safeBottomArea + 16 }}
                >

                    <View style={{ paddingHorizontal: 16, backgroundColor: 'white', borderRadius: 16 }}>
                        <TouchableOpacity
                            style={{ alignSelf: 'flex-end' }}
                            onPress={() => bottomSheetModalRef.current.collapse()}>
                            <CloseIcon width={24} height={24} />
                        </TouchableOpacity>
                        <CountryList
                            style={{ marginTop: 20 }}
                            data={countries}
                            selectedCountry={selectedCountry}
                            setSelectedCountry={onCountryClick}
                        />

                    </View>
                </BottomSheetView>
            </BottomSheet>

            <BottomSheet

                style={style.contentContainerStyle}
                borderRadius={24}
                snapPoints={snapPointsEmail}
                ref={bottomSheetEmail}
                index={0}>
                <BottomSheetView
                    onLayout={handleOnLayoutEmail}
                    style={{ paddingBottom: safeBottomArea + 16 }}
                >

                    <View>
                        <View style={{ paddingHorizontal: 16, backgroundColor: 'white', height: '100%' }}>
                            <TouchableOpacity
                                style={{ alignSelf: 'flex-end' }}
                                onPress={() => bottomSheetEmail.current.collapse()}>
                                <CloseIcon width={24} height={24} />
                            </TouchableOpacity>
                            <CustomText>{translate('send_to_email')}</CustomText>
                            <CustomInput
                                type='email'
                                title={translate('email')}
                                placeholder={translate('email_desc')}
                                error={!email.isValid && email.isChecked ? translate('error_email') : null}
                                value={email.value}
                                onChangeText={onEmailChange}
                                containerStyle={{ marginTop: 16 }}
                            />
                            <CustomButton
                                icon={EmailIconWhite}
                                types='primary'
                                title={translate('send')}
                                containerStyle={{ marginTop: 32 }}
                                loading={isLoading.email}
                                onPress={onEmailSend} />

                        </View>
                    </View>
                </BottomSheetView>
            </BottomSheet>
            {/* <CountryBottomSheet />
            <EmailBottomSheet /> */}
        </>
    )
}

const style = StyleSheet.create({
    topContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.secondary,
        alignItems: 'center'
    },
    contentContainerStyle: {
        borderRadius: 16,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.33,
        shadowRadius: 10,
        elevation: 10,
        backgroundColor: 'white'
    }
})

export default TarrifScreen