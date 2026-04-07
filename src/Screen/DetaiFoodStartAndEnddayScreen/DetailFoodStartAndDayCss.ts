import { StyleSheet } from 'react-native';
import { scale } from '../../utils/style/Reponsive';
import { heightPercentageToDP as hp , widthPercentageToDP as wp} from 'react-native-responsive-screen'

export const DetailFoodStartAndDayCSS = StyleSheet.create({
  container: {
    width: wp('100%'),
    // marginHorizontal:wp(1)
    // backgroundColor:'red'
  },
  quantityRevenue: {
    borderTopWidth: scale(2),
  },
});
