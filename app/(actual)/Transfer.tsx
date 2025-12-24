import { BackHandler, StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React, { useCallback, useState } from 'react'
import { TextInput } from 'react-native-gesture-handler'
import { router, Stack, useFocusEffect } from 'expo-router'
import { AntDesign } from '@expo/vector-icons'
import { useDispatch, useSelector } from 'react-redux'
import { addExpenses, addTransfer, RootState } from '@/components/ui/CombinedStore'
import DateTimePicker from '@react-native-community/datetimepicker';
import { expenses } from '@/components/ui/types'
import uuid from 'react-native-uuid';

const TransferLayout = () => {
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const currentId = useSelector((state: RootState) => state.selectedId.currentId);
  const currency = kitties?.find(k => k?.id === Number(currentId))?.initial?.Currency.split("-" , 2)[1];
  const [selectedPayer, setSelectedPayer] = useState('You');
  const [money, setmoney] = useState('0');
  const [selectedDate, setSelectedDate] = useState('');
  const [whoreceived, setwhoreceived] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState<string>("");
  const [show, setshow] = useState<boolean>(false);
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        router.replace("/(actual)");
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => subscription.remove();
    }, [])
  );
  const data = {name : whoreceived , amount : Number(money)};
  const include = selectedPayer === 'You' ? true : false;
  const CreatedAt = String(new Date());
  const exdata : expenses = {
    id : uuid.v4() ,
    CreatedAt : CreatedAt ,
    type :  "Transfer" ,
    WhoPaid : selectedPayer ,
    Whatfor : description ,
    HowMuch : Number(money) ,
    When : date ,
    Includedme : include ,
    MyShare : 0 ,
    Everyone : false ,
    SplitType :'equally',
    Details : [data]
  }
  const dispatch = useDispatch();
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          headerShown: true,
          title: "Add Transfer",
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push("/(actual)")}>
              <AntDesign name="arrowleft" size={24} color="#333" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity style={styles.nextButton} onPress={() => {
              router.push("/");
              dispatch(addTransfer({data:exdata , id:Number(currentId)}))
              }}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          )
        }}
      />
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Who gave money?</Text>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setSelectedPayer('You')} style={[styles.optionButton, selectedPayer === 'You' && styles.selectedOption]}>
            <Text style={styles.selectedOptionText}>You</Text>
          </TouchableOpacity>
          {kitties?.map((arr, index)=>(
            arr.Participants.map((name , i)=>{
            return <TouchableOpacity key={i} onPress={() => setSelectedPayer(name)} style={[styles.optionButton,selectedPayer === name && styles.selectedOption]}>
                    <Text style={styles.optionText}>{name}</Text>
                  </TouchableOpacity>
            })))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Who received money?</Text>
        <View style={styles.row}>
          {kitties?.map((arr, index)=>(
            arr.Participants.map((name , i)=>{
            return <TouchableOpacity key={i} onPress={() => setwhoreceived(name)} style={[styles.optionButton,whoreceived === name && styles.selectedOption]}>
                    <Text style={styles.optionText}>{name}</Text>
                  </TouchableOpacity>
            })))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What for?</Text>
        <TextInput
          inputMode='text'
          placeholder='Enter transfer reason'
          value={description}
          onChangeText={setDescription}
          style={styles.textInput}
          placeholderTextColor="#999"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How much?</Text>
        <View style={styles.row}>
          <TextInput
            inputMode='numeric'
            placeholder='0.00'
            value={money}
            onChangeText={setmoney}
            style={[styles.textInput, styles.amountInput]}
            placeholderTextColor="#999"
          />
          <TouchableOpacity style={styles.currencyButton}>
            <Text style={styles.optionText}>{currency}</Text>
            <AntDesign name="down" size={12} color="#666" style={{marginLeft: 4}} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>When?</Text>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setSelectedDate("Today")} style={[styles.optionButton, selectedDate === 'Today' && styles.selectedOption]}>
            <Text style={styles.selectedOptionText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSelectedDate("Yesterday")} style={[styles.optionButton, selectedDate === 'Yesterday' && styles.selectedOption]}>
            <Text style={styles.optionText}>Yesterday</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => {setSelectedDate("Specific");setshow(true);}} style={[styles.optionButton , selectedDate === 'Specific' && styles.selectedOption]}>
            <Text style={styles.optionText}>{date!== '' ? date : 'Select Date'}</Text>
              {show && <DateTimePicker
                  value={new Date()}
                  mode='date'
                  display='default'
                  onChange={(e , date)=>{
                  if(date){
                    setDate(`${date.getDate()}-${date.getMonth()}-${date.getFullYear()}`);                      setshow(false);
                  }
                  }}
              />}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

export default TransferLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  header: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  nextButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  nextButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    backgroundColor: '#fff',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  optionText: {
    fontSize: 14,
    color: '#020202ff',
    fontWeight: '500',
  },
  selectedOptionText: {
    fontSize: 14,
    color: '#0a0909ff',
    fontWeight: '600',
  },
  textInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#333',
  },
  amountInput: {
    flex: 1,
    marginRight: 8,
  },
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 8,
    backgroundColor: '#fff',
    minWidth: 80,
  },
})