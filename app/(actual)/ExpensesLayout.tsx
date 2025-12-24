import { BackHandler , StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import React, { useCallback,  useEffect,  useMemo,  useState } from 'react'
import { TextInput } from 'react-native-gesture-handler'
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { AntDesign } from '@expo/vector-icons'
import { useDispatch, useSelector } from 'react-redux'
import { addExpenses, addPriorinfo, removeDraftExpense, RootState } from '@/components/ui/CombinedStore'
import DateTimePicker from '@react-native-community/datetimepicker';
import { expenses } from '@/components/ui/types'
import uuid from 'react-native-uuid';

const ExpensesLayout = () => {
  type data = {
    name: string ,
    amount : number
  }
  const {type ,newmoney , summary , splitmode , expid} = useLocalSearchParams();
  const exid = useMemo(() => uuid.v4(), [])
  const dispatch = useDispatch();
  const NewMoney = String(newmoney ?? '0') ?? '0';
  const NewSummary = String(summary ?? '') ?? '';
  const Newtype = String(type ?? '') ?? '';
  const [extype, settype] = useState(Newtype);
  console.log(extype);
  const Newmode = String(splitmode ?? '') ?? '';
  const expenseId = expid ? String(expid) : exid;
  const isReturningFromSplit = Boolean(expid);
  console.log('ExpenseLayout:', { expenseId, isReturningFromSplit, expid });
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const currentId = useSelector((state: RootState) => state.selectedId.currentId);
  const kitt = kitties?.find(k => k?.id === Number(currentId));
  const info = kitt?.kitties?.find(e => e?.id === expenseId);
  const [selectedPayer, setSelectedPayer] = useState(info?.WhoPaid ?? 'You');
  const [selectedDate, setSelectedDate] = useState(info?.When ?? '');
  const [splitMethod, setSplitMethod] = useState('Equally');
  const [description, setDescription] = useState(info?.Whatfor ?? '');
  const parseParticipants = useCallback((str: string) => {
    if (!str) return []
    return str.split('#').map(entry => {
      const [name, amount] = entry.split('+')
      return { name, amount: parseFloat(amount) }
    })
  }, [])
  const participants = useMemo(() => parseParticipants(NewSummary), [NewSummary])
  const [money, setmoney] = useState(info?.HowMuch?.toString() ?? NewMoney);
  const [view , setview] = useState<data[]>(participants);
  const currency = kitties?.find(k => k?.id === Number(currentId))?.initial?.Currency.split("-" , 2)[1];
  const creator = kitties?.find(k => k?.id === Number(currentId))?.Name;
  const members = kitties?.find(k => k?.id === Number(currentId))?.Participants;
  const [Eview , Esetview] = useState<data[]>([]);
  useEffect(()=>{
      if(!members) return;
      const EtotalMoney = parseFloat(money) || 0;
      const EparticipantCount = members.length;
      console.log(`emembers ${EparticipantCount}`);
      const EamountPerPerson = EparticipantCount > 0 ? (EtotalMoney / EparticipantCount).toFixed(2) : 0;
      console.log(`EamountPerPerson ${EamountPerPerson}`);
      const Eremainder = EparticipantCount > 0 ? EtotalMoney - (Number(EamountPerPerson) * EparticipantCount) : 0;
      console.log(`Eremainder ${Eremainder}`);
      const Edecimal = Eremainder > 0 ? Eremainder : 0;
      console.log(`Edecimal ${Edecimal}`);
      const Efirstperson = members[0] || '';
      console.log(`Efirstperson ${Efirstperson}`);
      const aaaa: data[] = [] 
       members.forEach(p =>{
        if(p === Efirstperson && Eremainder > 0 ){
          aaaa.push( {
            name: p ,
            amount  : Number(EamountPerPerson) + Edecimal
          })
        }
        else{
          aaaa.push({
            name: p,
            amount  : Number(EamountPerPerson) 
          })
        }
      })
      console.log(`aaaa ${aaaa}`);
      Esetview(aaaa)
  } , [money]);
  console.log(`Eview ${Eview.forEach(d => {console.log(`Eview ${d.amount} ${d.name}`)})}`);
  useEffect(() => {
    if (isReturningFromSplit) {
      if (participants.length > 0) {
        setSplitMethod("Differently");
        setview(participants);
      } else if (info?.Everyone === false) {
        setSplitMethod("Differently");
        setview(info.Details || []);
      }
    }
  }, [isReturningFromSplit, participants, info]);
  useEffect(() => {
    if (participants.length > 0 && splitMethod === "Differently" && money) {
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
        if (isReturningFromSplit && info) {
          dispatch(removeDraftExpense({ expenseId: expenseId, kittyId: Number(currentId) }))
        }
        router.replace("/(actual)");
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      
      return () => subscription.remove();
    }, [])
  );
  const [date, setDate] = useState<string>("");
  const [show, setshow] = useState<boolean>(false);
  let include = false;
  let myshare = 0
  const includedme = () => 
    {
      view.map((data , i) => {
        if(data?.name === creator ) {
          include = true
          myshare = data?.amount;
        } 
      })
    };
  const CreatedAt = String(new Date());
  const exdata: expenses = useMemo(() => ({
    id: expenseId,
    CreatedAt: CreatedAt,
    type: Newtype === 'Expenses' ? 'Expense' : 'Income',
    WhoPaid: selectedPayer === 'You' ? String(creator) : selectedPayer,
    Whatfor: description,
    HowMuch: Number(money),
    When: date || selectedDate,
    Includedme: include,
    MyShare: myshare,
    Everyone: splitMethod === 'Equally',
    SplitType: Newmode === 'equally' ? "equally" : Newmode === 'amount' ? 'amount' : 'shares',
    Details: splitMethod === 'Equally' ? Eview : splitMethod === 'Differently' ? view : [],
  }), [expenseId, CreatedAt, Newtype, selectedPayer, description, money, date, selectedDate, include, myshare, splitMethod, Newmode, view])
  
const handleSplitDifferently = useCallback(() => {
    setSplitMethod('Differently')
    dispatch(addPriorinfo({ data: exdata, id: Number(currentId) }))
    router.push({
      pathname: "/(actual)/Split",
      params: {
        howmuch: money,
        path: "Expenses",
        exid: expenseId 
      }
    })
  }, [dispatch, exdata, currentId, expenseId])

  const handleNext = useCallback(() => {
    router.push("/")
    dispatch(addExpenses({ 
      data: exdata, 
      id: Number(currentId), 
      prevexid: isReturningFromSplit ? expenseId : undefined ,
      isUpdate: false
    }))
  }, [dispatch, exdata, currentId, expenseId])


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
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          )
        }}
      />
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{type === "Expense" ? "Who Paid?" : "Who Received"}</Text>
        <View style={styles.row}>
          <TouchableOpacity onPress={() => setSelectedPayer('You')}  style={[styles.optionButton,selectedPayer === 'You' && styles.selectedOption]}>
            <Text style={styles.selectedOptionText}>You</Text>
          </TouchableOpacity>
            {kitties?.map((arr, index)=>(
              arr.Participants.map((name , i)=>{
                if(name === String(creator)){
                  return 
                }else{
                  return <TouchableOpacity key={i} onPress={() => setSelectedPayer(name)} style={[styles.optionButton,selectedPayer === name && styles.selectedOption]}>
                      <Text style={styles.optionText}>{name}</Text>
                  </TouchableOpacity>
                }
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
          <TouchableOpacity onPress={() => {
            setSelectedDate("Specific");
            setshow(true);}
          } 
            style={[styles.optionButton, selectedDate === 'Specific' && styles.selectedOption]}>
            <Text style={styles.optionText}>{date!== '' ? date : 'Select Date'}</Text>
            {show && <DateTimePicker
                      value={new Date()}
                      mode='date'
                      display='default'
                      onChange={(e , date)=>{
                        if(date){
                          setDate(`${date.getDate()}-${date.getMonth()}-${date.getFullYear()}`);
                          setshow(false);
                        }
                      }}
                      />}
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
            onPress={handleSplitDifferently}>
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