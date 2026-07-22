/* eslint-disable no-undef */
/* eslint-disable prettier/prettier */
import React, {useEffect, useContext} from 'react';
import {
  View,
  StyleSheet,
  Image,
  ActivityIndicator,
  Linking,
  StatusBar
} from 'react-native';
import SafeAreaView from 'react-native-safe-area-view';
import CustomText from '../components/atoms/CustomText';
import Colors from '../constants/Colors';
import {default as Splash} from 'react-native-splash-screen';
import {getApplicationName, getVersion} from 'react-native-device-info';
import {showErrorAlert, checkAppVersion, showDialog, dismissDialog} from '../actions/commonActions';
import {Alert} from 'react-native';
import {BackHandler} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import StorageKey from '../constants/StorageKey';
import pkg from '../../package.json';
import { AuthContext } from '../../App';
import translate from '../locales/translate';

const SplashScreen = (props) => {
  Splash.hide();
  const { doneLoading } = useContext(AuthContext)
  const appVersion = getVersion();

  const showUpdateAlert = (response) => {
    Alert.alert(
      'Perhatian',
      response.is_major === true
        ? 'Untuk melanjutkan penggunaan aplikasi, anda harus melakukan pembaruan.'
        : 'Untuk kenyamanan anda menggunakan aplikasi, kami telah melakukan pembaruan.\n\nApakah anda ingin memperbarui aplikasi sekarang?',
      [
        {
          text: response.is_major === true ? 'Batal' : 'Lewati',
          onPress: () =>
            response.is_major === true
              ? BackHandler.exitApp()
              : props.navigation.navigate('Welcome'),
        },
        {
          text: 'Unduh',
          onPress: () => {
            Platform.OS == 'android'
              ? Linking.openURL('market://details?id=timedoor.net.solusispa')
              : Linking.openURL(
                  'itms-apps://itunes.apple.com/app/apple-store/id1559134191?mt=8',
                );
          },
        },
      ],
    );
  };
  const checkVersion = async () => {
    console.log('aanzftacheck')
    try {
      const response = await checkAppVersion(appVersion);
      const token = await AsyncStorage.getItem(StorageKey.KEY_ACCESS_TOKEN);
      if (response.need_update === true) {
        showUpdateAlert(response);
      } else {
        doneLoading()
        // token
        //   ? props.navigation.navigate('MainFlow')
        //   : props.navigation.navigate('Welcome');
      }
    } catch (err) {
      showDialog(err.message, false, () => { 
        checkVersion()
        dismissDialog() 
      }, null, translate('retry'))
      // showErrorAlert(err.message, false, checkVersion);
    }
  };
  useEffect(() => {
      checkVersion()
    // const willFocusSub = props.navigation.addListener('willFocus', () => {
    //   checkVersion()
    // });

    return () => {
      // willFocusSub.remove();
    };
  }, []);
  return (
    <View style={{flex: 1, color: Colors.secondary}}>
        <StatusBar backgroundColor={Colors.secondary} barStyle='dark-content'></StatusBar>
      <View style={styles.container}>
        <Image source={require('../assets/images/img_top_logo.png')} />
      </View>
      <View style={styles.versionContainer}>
        <ActivityIndicator size="small" color={Colors.primary} />
        <CustomText style={{color: 'black'}}>
          Ver. {appVersion} {pkg.mode == 'dev' ? 'dev' : ''}
        </CustomText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.secondary,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  versionContainer: {
    flexDirection: 'column',
    width: '100%',
    position: 'absolute',
    alignItems: 'center',
    padding: 16,
    bottom: 16,
  },
});

export default SplashScreen