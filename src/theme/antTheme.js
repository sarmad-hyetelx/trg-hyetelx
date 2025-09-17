import { appColors } from 'constants/colors';
import { theme } from 'antd';

const { darkAlgorithm, defaultAlgorithm } = theme;
const { aquaTeal, tealishBlue, darkTeal, darkBlue, white, black, lightGray, gray, gray100, gray300, gray500, gray700, gray800, gray900, transparent, deepTeal, darkerTeal, evenDarkerTeal } = appColors;

// This file is the main file that is responsible for the all theme and colours the components that are being used

const antTheme = (isDarkMode) => ({
  token: {
    colorPrimary: aquaTeal,
    colorError: tealishBlue,
    algorithm: isDarkMode ? darkAlgorithm : defaultAlgorithm,
    borderColor: isDarkMode ? deepTeal : gray,
  },
  components: {
    Layout: {
      siderBg: `linear-gradient(180deg, ${darkTeal} 0%, ${darkBlue} 100%)`,
      headerBg: white,
    },
    Breadcrumb: {
      itemColor: black,
      linkColor: black,
      separatorColor: black,
    },
    Menu: {
      itemColor: white,
      itemHoverColor: lightGray,
      itemSelectedColor: white,
      itemBg: transparent,
      itemSelectedBg: deepTeal,
      itemHoverBg: deepTeal,
      fontSize: 12,
      subMenuItemBg: transparent,
      popupBg: black,
    },
    Table: {
      stickyScrollBarBg: deepTeal,
      headerBg: isDarkMode ? appColors.darkBlue : gray,
      headerColor: isDarkMode ? white : black,
      bodyBg: isDarkMode ? gray800 : white,
      rowHoverBg: isDarkMode ? deepTeal : gray100,
      borderColor: isDarkMode ? deepTeal : gray,
    },
    Input: {
      colorText: isDarkMode ? white : black,
      colorBgContainer: isDarkMode ? gray800 : white,
      colorTextPlaceholder: isDarkMode ? lightGray : gray500,
      colorBorder: isDarkMode ? deepTeal : gray,
      colorTextDisabled: isDarkMode ? white : black
    },
    InputNumber: {
      colorText: isDarkMode ? white : black,
      colorBgContainer: isDarkMode ? gray800 : white,
      colorTextPlaceholder: isDarkMode ? lightGray : gray500,
      colorBorder: isDarkMode ? deepTeal : gray,
      colorTextDisabled: isDarkMode ? white : black
    },
    DatePicker: {
      colorText: isDarkMode ? white : black,
      colorBgElevated: isDarkMode ? gray800 : white,
      colorTextPlaceholder: isDarkMode ? lightGray : gray500,
      colorTextHeading: isDarkMode ? white : black,
      cellHoverBg: isDarkMode ? deepTeal : gray100,
      cellActiveWithRangeBg: isDarkMode ? evenDarkerTeal : aquaTeal,
      colorTextDisabled: isDarkMode ? white : black,
      colorIcon: isDarkMode ? white : black,
    },
    Button: {
      colorPrimary: deepTeal,
      colorPrimaryHover: darkerTeal,
      colorPrimaryActive: evenDarkerTeal,
      colorTextDisabled: isDarkMode ? deepTeal : black,
    },
    Pagination: {
      itemActiveBg: isDarkMode ? deepTeal : aquaTeal,
      colorPrimary: white,
      colorText: isDarkMode ? white : black,
      colorBgContainer: isDarkMode ? gray900 : white,
      colorTextDisabled: isDarkMode ? white : black,
      borderRadius: 8,
      itemSize: 32,
    },
    Select: {
      colorBgContainer: isDarkMode ? gray800 : white,
      colorText: isDarkMode ? white : black,
      colorTextPlaceholder: isDarkMode ? lightGray : gray500,
      optionSelectedBg: isDarkMode ? deepTeal : aquaTeal,
      colorBorder: isDarkMode ? deepTeal : gray,
      optionSelectedColor: isDarkMode ? white : black,
      multipleItemBg: isDarkMode ? deepTeal : aquaTeal,
      clearBg: isDarkMode ? deepTeal : aquaTeal,
      colorBgElevated: isDarkMode ? gray800 : white,
      optionActiveBg: isDarkMode ? deepTeal : aquaTeal,
      colorIcon: deepTeal,
      colorTextDisabled: isDarkMode ? gray500 : gray300
    },
    Modal: {
      contentBg: isDarkMode ? gray900 : white,
      headerBg: isDarkMode ? gray900 : white,
      titleColor: isDarkMode ? white : black,
      iconColor: isDarkMode ? white : black,
      footerBg: isDarkMode ? gray800 : white,
      colorText: isDarkMode ? white : black,
      headerBorderColor: isDarkMode ? gray700 : gray300,
      footerBorderColor: isDarkMode ? gray700 : gray300,
      borderRadius: 12,
    },
    Card: {
      colorTextHeading: isDarkMode ? white : black,
      headerBorderColor: isDarkMode ? deepTeal : gray300,
      borderColor: isDarkMode ? deepTeal : gray,
      outlinedColor: isDarkMode ? deepTeal : gray,
    },
    Divider: {
      colorSplit: isDarkMode ? deepTeal : gray,
    },
    List: {
      colorBgContainer: isDarkMode ? gray800 : white,
      colorText: isDarkMode ? white : black,
      colorSplit: isDarkMode ? deepTeal : gray,
      colorTextDescription: isDarkMode ? white : black,
    },
    Dropdown: {
      colorBgElevated: isDarkMode ? gray800 : white,
      colorText: isDarkMode ? white : black,
      colorTextDisabled: isDarkMode ? gray500 : gray300,
      colorTextDescription: isDarkMode ? gray500 : gray700,
      controlItemBgHover: isDarkMode ? deepTeal : gray100,
      controlItemBgActive: isDarkMode ? evenDarkerTeal : aquaTeal,
      controlItemBgSelected: isDarkMode ? evenDarkerTeal : aquaTeal,
      borderRadius: 8,
    },
  },

});

export default antTheme;
