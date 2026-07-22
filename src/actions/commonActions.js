import { Alert, View } from "react-native";
import React from 'react'
import { getBundleId } from 'react-native-device-info';
import LottieView from 'lottie-react-native';

export const ERROR = "ACTION_ERROR";
export const CLEAR_ERROR = "CLEAR_ACTION_ERROR";
import GenericCustomAlert from "../components/molecules/GenericCustomAlertComponents";
import DialogManager, { ScaleAnimation, DialogContent } from 'react-native-dialog-component';
import DialogComponent from "react-native-dialog-component/dist/DialogComponent";
import getClientVersioning from '../services/getClientVersioning'
import CustomText from "../components/atoms/CustomText";
import translate from "../locales/translate";
import CustomButton from "../components/atoms/CustomButton";
import { getErrorMessage } from "../services/baseApi";




export const showDialog = (message, isDoubleButton, positiveAction, negativeAction, positiveTitle, negativeTitle) => {
    console.log('alert dialog show')
    DialogManager.show({
        animationDuration: 0,
        ScaleAnimation: new ScaleAnimation(),
        width: '80%',
        dialogStyle: { borderRadius: 16, width: '80%' },
        dismissOnTouchOutside: false,
        children: (

            <GenericCustomAlert
                dialogTitle={message}
                isDoubleButton={isDoubleButton}
                onPositivePress={positiveAction ? positiveAction : () => DialogManager.dismissAll()}
                onNegativePress={negativeAction ? negativeAction : () => DialogManager.dismissAll()}
                positiveTitle={positiveTitle}
                negativeTitle={negativeTitle} />
        ),
    }, () => {
        console.log('callback - show');
    });
}

export const showLoadingDialog = (message) => {
    console.log('alert dialog show')
    DialogManager.show({
        animationDuration: 0,
        ScaleAnimation: new ScaleAnimation(),
        width: '80%',
        dialogStyle: { borderRadius: 16, width: '80%' },
        dismissOnTouchOutside: false,
        children: (

            <View style={{ margin: 20 }}>
                <LottieView
                    ref={animation => {
                        this.animation = animation;
                    }}
                    autoPlay
                    loop
                    style={{ width: 200, height: 100, alignSelf: 'center' }}
                    source={require('../assets/lottie/download.json')}
                />
                <CustomText style={{ fontFamily: 'Lato-Bold', fontSize: 18, marginBottom: 10, alignSelf: 'center' }}>{message}</CustomText>
            </View>
        ),
    }, () => {
        console.log('callback - show');
    });
}

export const showSuccessDialog = (message) => {
    DialogManager.show({
        animationDuration: 0,
        ScaleAnimation: new ScaleAnimation(),
        width: '80%',
        dialogStyle: { borderRadius: 16, width: '80%' },
        dismissOnTouchOutside: false,
        children: (

            <View style={{ margin: 20 }}>
                <LottieView
                    ref={animation => {
                        this.animation = animation;
                    }}
                    autoPlay
                    loop
                    style={{ width: 200, height: 100, alignSelf: 'center' }}
                    source={require('../assets/lottie/success.json')}
                />
                <CustomText style={{ fontFamily: 'Lato-Bold', fontSize: 18, marginBottom: 10, alignSelf: 'center', textAlign: 'center' }}>{message}</CustomText>
                <CustomButton types='primary' onPress={() => DialogManager.dismiss()} title={translate('ok')} />
            </View>
        ),
    }, () => {
        console.log('callback - show');
    });
}

export const dismissDialog = (callback) => {
    DialogManager.dismissAll(() => {
    });
}

export const clearError = () => {
    return { type: CLEAR_ERROR };
}

export const checkAppVersion = async (version) => {
    try {
        const response = await getClientVersioning.get("/version", {
            params: {
                package: getBundleId(),
                version: version
            }
        });
        return response.data.data;
    } catch (error) {
        getErrorMessage(error);
    }
}