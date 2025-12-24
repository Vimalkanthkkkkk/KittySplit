import { BackHandler , StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React, { useCallback,  useEffect,  useState } from 'react'
import { TextInput } from 'react-native-gesture-handler'
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { AntDesign } from '@expo/vector-icons'
import { useSelector } from 'react-redux'
import { RootState } from '@/components/ui/CombinedStore'

const ExpensesLayout = () => {
  type data = {
    name: string ,
    amount : number
  }
  const {newmoney , summary} = useLocalSearchParams();
  const NewMoney = String(newmoney ?? '0') ?? '0';
  const NewSummary = String(summary ?? '') ?? '';
  
  const [selectedPayer, setSelectedPayer] = useState('You');
  const [selectedDate, setSelectedDate] = useState('');
  const [splitMethod, setSplitMethod] = useState('Equally');
  const [description, setDescription] = useState('');
  const parseParticipants = (str : string) => {
    return str.split('#').map(entry => {
      const [name, amount] = entry.split('+');
      return { name, amount: parseFloat(amount) };
  });};
  const participants = parseParticipants(NewSummary);
  const [money , setmoney] = useState(NewMoney);
  const [view , setview] = useState<data[]>(participants);
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const currentId = useSelector((state: RootState) => state.selectedId.currentId);
  const currency = kitties?.find(k => k?.id === Number(currentId))?.initial?.Currency.split("-" , 2)[1];
  useEffect(() => {
    if(summary){
      setSplitMethod("Differently")
    }
    if (participants.length > 0 && splitMethod === "Differently") {
      const totalMoney = parseFloat(money) || 0;
      const participantCount = participants.length;
      const amountPerPerson = participantCount > 0 ? (totalMoney / participantCount).toFixed(2) : 0;
      const summaryremainder = participantCount > 0 ? totalMoney - (Number(amountPerPerson) * participantCount) : 0;
      const summarydecimal = summaryremainder > 0 ? summaryremainder : 0;
      const summaryfirstperson = participants[0]?.name || '';
      const aaa: data[] = [] 
      const updatedParticipants = participants?.map((b , i)  =>{
        if(b?.name === summaryfirstperson && summaryremainder > 0 ){
          aaa.push( {
            ...b,
            amount  : Number(amountPerPerson) + summarydecimal
          })
        }
        else{
          aaa.push({
            ...b,
            amount  : Number(amountPerPerson) 
          })
        }
      })
      setview(aaa);
    }
  }, [money]); 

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

  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          headerShown: true,
          title: "Add Expense",
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.push("/(actual)")}>
              <AntDesign name="arrowleft" size={24} color="#333" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity style={styles.nextButton} onPress={() => router.push("/")}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          )
        }}
      />
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Who Paid?</Text>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setSelectedPayer('You')}  style={[styles.optionButton,selectedPayer === 'You' && styles.selectedOption]}>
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
        <Text style={styles.sectionTitle}>What for?</Text>
        <TextInput
          inputMode='text'
          placeholder='Enter expense description'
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
          <TouchableOpacity onPress={() => setSelectedDate("Specific")} style={[styles.optionButton, selectedDate === 'Specific' && styles.selectedOption]}>
            <Text style={styles.optionText}>Select Date</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to split?</Text>
        <View style={styles.column}>
          <TouchableOpacity  onPress={() => setSplitMethod('Equally')} style={[styles.splitOption, splitMethod === 'Equally' && styles.selectedOption]}>
            <Text style={styles.selectedOptionText}>Equally between everyone</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.splitOption , splitMethod === 'Differently' && styles.selectedOption]}
            onPress={() => {
              setSplitMethod('Differently');
              router.push({pathname:"/(actual)/Split" , params:{howmuch : money , path : "Expenses"}})}}>
            <Text style={styles.optionText}>Split differently</Text>
            <AntDesign name="right" size={16} color="#666" />
          </TouchableOpacity>
        </View>
      </View>
      <View>
      {participants.length > 0 && (
        <View>
          {view.map((participant, index) => (
            <View key={index} style={styles.participantRow}>
              <Text style={styles.participantName}>
                {participant.name || ' '}
              </Text>
              <Text style={styles.participantAmount}>
                {participant.amount && NewSummary ? participant.amount.toFixed(2) : ' '}
              </Text>
            </View>
          ))}
        </View>
      )}
        </View>        
    </View>
  )
}

export default ExpensesLayout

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
    marginBottom: 10,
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
  column: {
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    backgroundColor: '#ffffffff',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedOption: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  optionText: {
    fontSize: 14,
    color: '#140f0fff',
    fontWeight: '500',
  },
  selectedOptionText: {
    fontSize: 14,
    color: '#151010ff',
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
  splitOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    backgroundColor: '#fff',
  },
    participantRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  participantName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  participantAmount: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
})