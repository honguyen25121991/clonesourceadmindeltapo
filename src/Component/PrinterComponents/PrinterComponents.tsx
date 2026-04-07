import { useEffect, useState } from 'react';
import {
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Platform,
  StatusBar,
} from 'react-native';
import { Text, View } from '../index';
import { useDispatch, useSelector } from 'react-redux';
import { ThunkDispatch } from '@reduxjs/toolkit';
import { deletePrinter, setListPrinter, setShowListPrinter } from '../../Redux/Slide';
import { heightWindow, scale, widthWindow } from '../../utils/style/Reponsive';
import { scanLANForPrinters } from '../../utils/scanLANForPrinters';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { handleDeletePrinter, handleUpdatePrinter } from '../../api/handleApi';
import { useAppSelector } from '../../hooks';
import { languages } from '../../constants';

interface PrinterForm {
  id: string;
  ip: string;
  name: string;
  type: string;
  paperSize: string;
  isDefault: boolean;
  showTypeDropdown: boolean;
  showPaperDropdown: boolean;
}
interface Printer {
  ip: string;
}

interface ServerPrinter {
  id: string | null;
  ip_address: string;
  name: string;
  active: number; // có thể dùng để lọc máy in active (1: active, 0: inactive)
  default: number; // 1 hoặc 0
  printer_type: string;
}
interface IHandleProduct {
  [key: string]: string | undefined;
}

const paperSizes = ['58mm', '80mm'];
const generateId = () => `${Date.now()}-${Math.floor(Math.random() * 100000)}`;


const PrinterComponents = () => {
  const isCheckLang = useAppSelector(state => state.getData.isCheckLang);
const xmlDataLang = useAppSelector(state => state.getData.xmlData);

const selectedLang = (languages[isCheckLang as number] || {})?.lang;
const checkLangue = (): IHandleProduct | null => {
  const langData = languages[isCheckLang as number];
  if (langData) {
    const result: IHandleProduct = {};
    langData.fields.forEach((field: string) => {
      result[field] = xmlDataLang?.[selectedLang]?.[field];
    });
    return result;
  }
  return null;
};
const langData = checkLangue();
  const {
    titlePrinterScreen,
    addressIpPrinterScreen,
    placeholderIpPrinterScreen,
    namePrinterScreen,
    placeholderNamePrinterScreen,
    typePrinterScreen,
    placeholderTypePrinterScreen,
    kitchenPrinterScreen,
    receiptPrinterScreen,
    paperSizePrinterScreen,
    placeholderPaperSizePrinterScreen,
    defaultTextPrinterScreen,
    btnDeletePrinterScreen,
    btnUpdatePrinterScreen,
    btnAddPrinterScreen,
    btnExitPrinterScreen,
    ipInvalidPrinterScreen,
    findPrinterScreen,
    notFoundPrinterScreen,
  }: any = langData;
  const [forms, setForms] = useState<PrinterForm[]>([
  ]);
const printerTypes = ["kitchen", "receipt"];

  const [foundPrinters, setFoundPrinters] = useState<string[]>([]);
  const [hasScanned, setHasScanned] = useState(false); 
  const [loading, setLoading] = useState(false);
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);

  const dispatch = useDispatch<ThunkDispatch<boolean, string, any>>();
  const access_token = useAppSelector(state => state.counter.access_token);
  const listPrinters = useAppSelector(state => state.counter.listPrinters);
  const close = () => {
    setForms([
      {
        id: "null",
        ip: '',
        name: '',
        type: placeholderTypePrinterScreen,
        paperSize: placeholderPaperSizePrinterScreen,
        isDefault: false,
        showTypeDropdown: false,
        showPaperDropdown: false,
      },
    ]);
    dispatch(setShowListPrinter(false));
  };

  const validateIP = (ip: string) => {
    const regex = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;
    return regex.test(ip.trim());
  };
  // Kiểm tra xem form đã đầy đủ chưa
  useEffect(() => {
    const allValid = forms.every(form =>
      form.ip.trim() !== '' &&
      form.name.trim() !== '' &&
      form.type !== placeholderTypePrinterScreen &&
      form.paperSize !== placeholderPaperSizePrinterScreen
    );

    setIsSaveDisabled(!allValid);
    if (forms.length == 0) {
      setIsSaveDisabled(true);
    }
  }, [forms]);

  useEffect(() => {
    if (listPrinters && Array.isArray(listPrinters) && listPrinters.length > 0) {
      const mappedForms: PrinterForm[] = listPrinters.map((printer) => ({
        id: printer.id,
        ip: printer.ip_address || '',
        name: printer.name || '',
        type: printer.printer_type || placeholderTypePrinterScreen,
        paperSize: printer.paper_size
          ? `${printer.paper_size}mm`
          : placeholderPaperSizePrinterScreen,
        isDefault: printer.default === 1,
        showTypeDropdown: false,
        showPaperDropdown: false,
      }));

      setForms(mappedForms);
    }
  }, [listPrinters]);

  useEffect(() => {
    setIsSaveDisabled(true);
  }, []);

  const deletePrinterForm = async (id: string) => {
    setForms(prev => prev.filter(form => form.id !== id));
    const resDeletePrinter = await handleDeletePrinter(access_token, id);
    if (resDeletePrinter.data.status_code === 200) {
      alert(resDeletePrinter.data.message);
      dispatch(deletePrinter(id));
      setIsSaveDisabled(true);
    }
  };

  const toggleCheckbox = (id: string) => {
    setForms(prevForms => {
      const current = prevForms.find(f => f.id === id);
      if (!current) return prevForms;

      if (current.type === placeholderTypePrinterScreen && !current.isDefault) {
        // Không cho set nếu type placeholder
        return prevForms;
      }

      if (current.isDefault) {
        return prevForms.map(form =>
          form.id === id ? { ...form, isDefault: false } : form
        );
      }

      return prevForms.map(form => {
        if (form.type === current.type) {
          return { ...form, isDefault: form.id === id };
        }
        return form;
      });
    });
  };



  // Sửa hàm scanNet để cập nhật hasScanned
  const scanNet = async () => {
    setLoading(true);
    setFoundPrinters([]);  // reset danh sách cũ

    await scanLANForPrinters((ip:any) => {
      setFoundPrinters(prev => {
        if (!prev.includes(ip)) {
          return [...prev, ip];
        }
        return prev;
      });
    });

    setLoading(false);
    setHasScanned(true);
  };



  const addPrinterForm = () => {
    const newForm: PrinterForm = {
      id: generateId(),
      ip: '',
      name: '',
      type: placeholderTypePrinterScreen,
      paperSize: placeholderPaperSizePrinterScreen,
      isDefault: false,
      showTypeDropdown: false,
      showPaperDropdown: false,
    };
    setForms(prev => [...prev, newForm]);
  };

  const updateFormField = (id: string, field: keyof PrinterForm, value: string | boolean) => {
    setForms(prev =>
      prev.map(form => (form.id === id ? { ...form, [field]: value } : form))
    );
  };

  const renderDropdown = (
    id: string,
    selectedValue: string,
    fieldName: keyof PrinterForm,
    items: string[],
    placeholder: string,
    showDropdown: boolean,
    showFieldName: keyof PrinterForm
  ) => (
    <View style={styles.inputContainer}>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => updateFormField(id, showFieldName, !showDropdown)}
      >
        <Text style={[styles.dropdownText, selectedValue === placeholder && { color: '#999' }]}>
          {selectedValue}
        </Text>
      </TouchableOpacity>
      {showDropdown && (
        <View style={styles.dropdownContainer}>
          <FlatList
            data={items}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.dropdownItem}
                onPress={() => {
                  updateFormField(id, fieldName, item);
                  updateFormField(id, showFieldName, false);
                }}
              >
                <Text style={styles.dropdownItemText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );

  const renderForm = ({ item }: { item: PrinterForm }) => (
    <View style={styles.formContainer}>
      <View style={styles.inputRow}>
        <Text style={styles.label}>{addressIpPrinterScreen}</Text>
        <TextInput
          value={item.ip}
          onChangeText={(text) => updateFormField(item.id, 'ip', text)}
          style={styles.textInput}
          placeholder={placeholderIpPrinterScreen}
          placeholderTextColor="#999"
        />
      </View>
      <View style={styles.inputRow}>
        <Text style={styles.label}>{namePrinterScreen}</Text>
        <TextInput
          value={item.name}
          onChangeText={(text) => updateFormField(item.id, 'name', text)}
          style={styles.textInput}
          placeholder={placeholderNamePrinterScreen}
          placeholderTextColor="#999"
        />
      </View>
      <View style={styles.inputRow}>
        <Text style={styles.label}>{typePrinterScreen}</Text>
        {renderDropdown(
          item.id,
          item.type,
          'type',
          printerTypes,
          placeholderTypePrinterScreen,
          item.showTypeDropdown,
          'showTypeDropdown'
        )}
      </View>
      <View style={styles.inputRow}>
        <Text style={styles.label}>{paperSizePrinterScreen}</Text>
        {renderDropdown(
          item.id,
          item.paperSize,
          'paperSize',
          paperSizes,
          placeholderPaperSizePrinterScreen,
          item.showPaperDropdown,
          'showPaperDropdown'
        )}
      </View>
      <View style={[styles.inputRow, {

      }]}>
        <View>
          <Text style={styles.label}>{defaultTextPrinterScreen}</Text>

        </View>

        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <TouchableOpacity style={styles.checkboxContainer} onPress={() => toggleCheckbox(item.id)}>
            <View
              style={[
                styles.checkbox,
                item.isDefault && { backgroundColor: '#007AFF', borderColor: '#007AFF' },
                { marginLeft: scale(40) }
              ]}
            >
              {item.isDefault && <Text style={styles.checkboxText}>✓</Text>}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              marginLeft: 10,
              backgroundColor: 'red',
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 6,
              height: scale(40),
              width: scale(100),
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => deletePrinterForm(item.id)}

          >
            <Text style={{ color: '#fff', fontWeight: '600', fontSize: scale(18) }}>{btnDeletePrinterScreen}</Text>
          </TouchableOpacity>
        </View>

      </View>


    </View>
  );

  const savePrinters = async () => {
    for (const form of forms) {
      if (!validateIP(form.ip)) {
        alert(`${ipInvalidPrinterScreen}: ${form.ip}`);
        return;
      }
    }


    // Format lại data theo mẫu
    const list_printer = forms.map(form => ({
      id: form.id ? form.id : null,
      ip_address: form.ip.trim(),
      name: form.name.trim(),
      active: 1, // mặc định active = 1
      default: form.isDefault ? 1 : 0,
      printer_type: form.type,
      paper_size: form.paperSize.replace(/[^0-9]/g, ''), // chỉ lấy số, bỏ hết ký tự không phải số
    }));

    const formattedData = { list_printer };

    const updatePrinter = await handleUpdatePrinter(access_token, formattedData);
    if (updatePrinter.data.status_code === 200) {
      dispatch(setListPrinter(updatePrinter.data.data));
      alert(updatePrinter.data.message);
      setForms([
        {
          id: "null",
          ip: '',
          name: '',
          type: placeholderTypePrinterScreen,
          paperSize: placeholderPaperSizePrinterScreen,
          isDefault: false,
          showTypeDropdown: false,
          showPaperDropdown: false,
        },
      ]);
    }
    // Nếu tất cả hợp lệ, xử lý lưu tiếp
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={forms}
        renderItem={renderForm}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{
            alignItems: 'center',
            marginHorizontal: scale(10),
            // marginVertical: scale(10),
          }}
          >
            <View
              style={[{
                flexDirection: 'row',
                width: '100%',
                alignItems: 'center',
              }]}
              jContentBetween
            >
              <Text style={[styles.title]}
                mainColor
              >{titlePrinterScreen}</Text>
              {loading ? (
                <ActivityIndicator size="small" color={'#007AFF'} />
              ) : (
                <TouchableOpacity onPress={scanNet}>
                  {/* @ts-ignore */}
                  <Ionicons name="search" size={34} color={'#000'} />
                </TouchableOpacity>
              )}
            </View>

            <View
              style={[{
                flexDirection: 'row',
              }]}
            >
              {foundPrinters.length > 0 ? (
                <View style={[{
                  flexDirection: 'row',
                  width: '100%',
                  alignItems: 'center',
                }]}
                  jContentBetween>
                  <Text style={styles.foundPrintersTitle}>{findPrinterScreen}:</Text>
                  <Text style={styles.foundPrintersText}>
                    {foundPrinters.join('\n')}
                  </Text>
                </View>
              ) : hasScanned ? (
                <Text style={styles.foundPrintersText}>{notFoundPrinterScreen}</Text>
              ) : null}
            </View>

          </View>
        }
        contentContainerStyle={styles.listContent}
      />
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.button,
            {
              backgroundColor: isSaveDisabled ? '#ccc' : '#0EA5E9',
            },
          ]}
          disabled={isSaveDisabled}
          onPress={savePrinters}
        >
          <Text style={styles.buttonText}>{btnUpdatePrinterScreen}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#0EA5E9' }]} onPress={addPrinterForm}>
          <Text style={styles.buttonText}>{btnAddPrinterScreen}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: 'red' }]} onPress={close}>
          <Text style={styles.buttonText}>{btnExitPrinterScreen}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    height: '100%',
    marginHorizontal: scale(5),
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 ,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: scale(10),
    marginVertical: scale(10),
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  formContainer: {
    marginBottom: scale(20),
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: scale(10),
    backgroundColor: '#f9f9f9',
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: scale(5),
  },
  label: {
    fontSize: 16,
    color: '#000',
  },
  textInput: {
    width: '70%',
    borderWidth: 2,
    borderColor: '#4A90E2',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#FFF',
  },
  inputContainer: {
    width: '70%',
    marginVertical: 2,
  },
  dropdownButton: {
    borderWidth: 2,
    borderColor: '#4A90E2',
    borderRadius: 8,
    padding: 10,
    backgroundColor: '#FFF',
    justifyContent: 'center',
  },
  dropdownText: {
    fontSize: 16,
    color: '#000',
  },
  dropdownContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 120,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#000',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#000',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxText: {
    color: '#fff',
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: scale(10),
  },
  button: {
    width: widthWindow * 0.3,
    height: heightWindow * 0.06,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: widthWindow * 0.04,
  },
  listContent: {
    paddingBottom: scale(20),
  },
  foundPrintersContainer: {
    marginTop: scale(10),
    padding: scale(10),
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  foundPrintersTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: scale(5),
  },
  foundPrintersText: {
    fontSize: 16,
    color: '#333',
  },
});

export default PrinterComponents;
