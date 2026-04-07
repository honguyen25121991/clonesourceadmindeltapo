import { Platform, StatusBar, StyleSheet } from 'react-native';
import { scale } from '../../utils/style/Reponsive';

export const LoginScreenCss = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 
  },
  InputCss: {
    padding: scale(12),
    flex: 1,
  },

  loginIcon: { marginHorizontal: scale(10) },
  buttonLogin: {
    width: '100%',
    height: scale(48),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: scale(4),
    marginVertical: scale(4),
  },
  iconPhone: {
    width: scale(50),
    alignItems: 'center',
    height: scale(50),
    borderRadius: scale(25),
    justifyContent: 'center',
    borderWidth: scale(2),
    marginLeft: scale(300),
    marginTop: scale(40),
  },
});
