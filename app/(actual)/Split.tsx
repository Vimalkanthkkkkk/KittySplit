import { StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native'
import React, { useState, useEffect } from 'react'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useSelector } from 'react-redux'
import { RootState } from '@/components/ui/CombinedStore'
import { AntDesign, Feather } from '@expo/vector-icons'

type ParticipantData = {
  isincluded: boolean;
  amount: number;
  share: number ;
  shareamount : number
}

const Payment = () => {
  const {howmuch , path , exid} = useLocalSearchParams(); 
  const initial = String(howmuch ?? '0');
  const previouspath = String(path);
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const currentId = useSelector((state: RootState) => state?.selectedId?.currentId);
  const Participants = kitties?.find(k => k?.id === Number(currentId))?.Participants ?? [];
  const [money, setMoney] = useState(initial);
  const [participantStates, setParticipantStates] = useState(new Map<string, ParticipantData>());
  const [splitMode, setSplitMode] = useState('equally');
  const selectedCount = Array.from(participantStates.values()).filter(v => v?.isincluded).length;
  const totalMoney = parseFloat(money) || 0;
  const eachShare = selectedCount > 0 ? Math.floor((totalMoney / selectedCount) * 100) / 100 : 0;
  const remainder = selectedCount > 0 ? totalMoney - (eachShare * selectedCount) : 0;
  const decimal = remainder > 0 ? remainder : 0;
  const firstperson = Participants[0] || '';
  useEffect(() => {
    if (Participants.length > 0) {
      const initialMap = new Map<string, ParticipantData>();
      Participants.forEach(name => {
        const baseAmount = eachShare;
        const finalAmount = name === firstperson && remainder > 0 ? baseAmount + decimal : baseAmount;
        
        initialMap.set(name, {
          isincluded: true,
          amount: Number(finalAmount.toFixed(2)),
          share: 1, 
          shareamount : Number(finalAmount.toFixed(2))
        });
      });
      setParticipantStates(initialMap);
    }
  }, [Participants]);

  const toggleParticipant = (name: string) => {
    setParticipantStates(prevMap => {
      const newMap = new Map<string, ParticipantData>(prevMap);
      const current = newMap.get(name);
      if (current) {
        newMap.set(name, {
          ...current,
          isincluded: !current.isincluded
        });
      }
      return newMap;
    });
  };

  const changeAmount = (name: string, newAmount: string) => {
    const inputAmount = parseFloat(newAmount) || 0;
    const remainingMoney = totalMoney - inputAmount;
    const otherSelectedCount = selectedCount - 1;
    const amountForOthers = otherSelectedCount > 0 ? remainingMoney / otherSelectedCount : 0;

    setParticipantStates(prevMap => {
      const newMap = new Map<string, ParticipantData>(prevMap);
      const current = newMap.get(name);
      if (current) {
        newMap.set(name, {
          ...current,
          amount: inputAmount
        });
      }
      newMap.forEach((value, key) => {
        if (key !== name && value.isincluded) {
          newMap.set(key, {
            ...value,
            amount: Number(amountForOthers.toFixed(2))
          });
        }
      });
      return newMap;
    });
  };

  const changeShare = (name: string, value: string) => {
    const newShare = parseFloat(value) || 0;
    setParticipantStates(prevMap => {
      const newMap = new Map<string, ParticipantData>(prevMap);
      const current = newMap.get(name);
      if (current) {
        newMap.set(name, {
          ...current,
          share: newShare
        });
      }
      return newMap;
    });
    recalculateByShares();
  };
  const recalculateByShares = () => {
    setParticipantStates(prevMap => {
      const newMap = new Map<string, ParticipantData>(prevMap);
      let totalShares = 0;
      newMap.forEach((value) => {
        if (value.isincluded) {
          totalShares += value.share;
        }
      });
      if (totalShares > 0) {
        const selectedParticipants = Array.from(newMap.entries()).filter(([, value]) => value.isincluded);
        let remainingAmount = totalMoney;
        
        selectedParticipants.forEach(([key, value]) => {
          const baseShareAmount = Math.floor(((totalMoney * value.share) / totalShares) * 100) / 100;
          newMap.set(key, {
            ...value,
            shareamount: baseShareAmount
          });
          remainingAmount -= baseShareAmount;
        });

        if (remainingAmount > 0 && selectedParticipants.length > 0) {
          const firstParticipant = selectedParticipants[0];
          const [firstKey, firstValue] = firstParticipant;
          const current = newMap.get(firstKey);
          if (current) {
            newMap.set(firstKey, {
              ...current,
              shareamount: Number((current.shareamount + remainingAmount).toFixed(2))
            });
          }
        }
      }
      return newMap;
    });
  };

  useEffect(() => {
    if (splitMode === 'equally') {
      setParticipantStates(prevMap => {
        const newMap = new Map<string, ParticipantData>(prevMap);
        const selectedParticipants = Array.from(newMap.entries()).filter(([, value]) => value.isincluded);
        selectedParticipants.forEach(([key], index) => {
          const baseAmount = eachShare;
          const finalAmount = key === firstperson && remainder > 0 ? baseAmount + decimal : baseAmount;
          
          const current = newMap.get(key);
          if (current) {
            newMap.set(key, {
              ...current,
              amount: Number(finalAmount.toFixed(2))
            });
          }
        });
        
        return newMap;
      });
    } else if (splitMode === 'shares') {
      recalculateByShares();
    }
  }, [splitMode, eachShare, remainder, decimal, firstperson]);
const CombinedNameandAmount = (map: Map<string, ParticipantData>, separator: string = '#', returnShares: boolean): string => {
  if (!map || map.size === 0) return '';
    return Array.from(map.entries())
      .filter(([, v]) => v?.isincluded)
      .map(([k, v]) => {
        let value: number;
        if (returnShares) {
          value = v.shareamount || 0;
        } else {
          value = splitMode === 'shares' ? (v.shareamount || 0) : (v.amount || 0);
        }
        return `${k}+${value.toFixed(2)}`;
      })
      .join(separator);
};
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{
          headerShown: true,
          title: "How to split?",
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerLeft: () => (
            <TouchableOpacity onPress={() => {
                if (previouspath?.trim() === "Expenses") { 
                  const shouldReturnShares = splitMode === 'shares';
                  router.push({
                    pathname: "/(actual)/ExpensesLayout", 
                    params: {
                      newmoney: money, 
                      summary: CombinedNameandAmount(participantStates, "#", shouldReturnShares) ,
                      splitmode : splitMode ,
                      expid : exid ,
                      type : "Expenses"
                    }
                  });
                } else {
                  router.push("/");
                }
              }}>
              <AntDesign name="arrowleft" size={24} color="#333" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity style={styles.okButton} 
              onPress={() => {
                if (previouspath?.trim() === "Expenses") { 
                  const shouldReturnShares = splitMode === 'shares';
                  router.push({
                    pathname: "/(actual)/ExpensesLayout", 
                    params: {
                      newmoney: money, 
                      summary: CombinedNameandAmount(participantStates, "#", shouldReturnShares),
                      splitmode : splitMode ,
                      expid :exid ,
                      type : "Expenses"
                    }
                  });
                } else {
                  router.push("/");
                }
              }}>
              <Text style={styles.okButtonText}>OK</Text>
            </TouchableOpacity>
          )
        }}
      />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Total Amount</Text>
        <View style={styles.row}>
          <TextInput
            inputMode='numeric'
            placeholder='0.00'
            value={money}
            onChangeText={setMoney}
            style={styles.amountInput}
            placeholderTextColor="#999"
          />
          <TouchableOpacity style={styles.currencyButton}>
            <Text style={styles.currencyText}>USD</Text>
            <AntDesign name="down" size={12} color="#666" style={{marginLeft: 4}} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Split Method</Text>
        <View style={styles.row}>
          <TouchableOpacity 
            style={[styles.modeButton, splitMode === 'equally' && styles.selectedMode]}
            onPress={() => setSplitMode('equally')}
          >
            <Text style={[styles.modeText, splitMode === 'equally' && styles.selectedModeText]}>
              Equally
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.modeButton, splitMode === 'amount' && styles.selectedMode]}
            onPress={() => setSplitMode('amount')}
          >
            <Text style={[styles.modeText, splitMode === 'amount' && styles.selectedModeText]}>
              Amount
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.modeButton, splitMode === 'shares' && styles.selectedMode]}
            onPress={() => setSplitMode('shares')}
          >
            <Text style={[styles.modeText, splitMode === 'shares' && styles.selectedModeText]}>
              Shares
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Participants ({selectedCount} selected)</Text>
        <View style={styles.participantsList}>
          {Participants.map((participant, index) => {
            const participantData = participantStates.get(participant);
            const isSelected = participantData?.isincluded || false;
            
            return (
              <View key={participant} style={styles.participantRow}>
                <TouchableOpacity 
                  style={styles.checkboxContainer}
                  onPress={() => toggleParticipant(participant)}
                >
                  {isSelected ? (
                    <AntDesign name="checksquareo" size={24} color="#007AFF" />
                  ) : (
                    <Feather name="square" size={24} color="#999" />
                  )}
                </TouchableOpacity>
                
                <View style={styles.participantInfo}>
                  <Text style={[styles.participantName, !isSelected && styles.disabledText]}>
                    {participant}
                  </Text>
                  
                  {isSelected && splitMode === 'equally' && (
                    <Text style={styles.shareAmount}>
                      ${participantData?.amount?.toFixed(2) || '0.00'}
                    </Text>
                  )}
                  
                  {isSelected && splitMode === 'amount' && (
                    <TextInput
                      style={styles.amountInputSmall}
                      placeholder="0.00"
                      value={String(participantData?.amount || '')}
                      onChangeText={(text) => changeAmount(participant, text)}
                      inputMode="numeric"
                      placeholderTextColor="#999"
                    />
                  )}
                  
                  {isSelected && splitMode === 'shares' && (
                    <View style={styles.sharesContainer}>
                      <TextInput
                        style={styles.sharesInput}
                        placeholder="1"
                        value={String(participantData?.share || '')}
                        onChangeText={(text) => changeShare(participant, text)}
                        inputMode="decimal"
                        placeholderTextColor="#999"
                      />
                      <Text style={styles.shareAmount}>
                        ${participantData?.shareamount?.toFixed(2) || '0.00'}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {selectedCount > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Amount:</Text>
            <Text style={styles.summaryValue}>${totalMoney.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Selected Participants:</Text>
            <Text style={styles.summaryValue}>{selectedCount}</Text>
          </View>
          {splitMode === 'equally' && remainder > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Extra for {firstperson}:</Text>
              <Text style={styles.summaryValue}>+${decimal.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Verification:</Text>
            <Text style={styles.summaryValue}>
              $ {splitMode === 'amount' ? Array.from(participantStates.values())
                .filter(v => v.isincluded)
                .reduce((sum, v) => sum + v.amount, 0)
                .toFixed(2) :  Array.from(participantStates.values())
                .filter(v => v.isincluded)
                .reduce((sum, v) => sum + v.shareamount, 0)
                .toFixed(2) }
            </Text>
          </View>
        </View>
      )}
    </View>
)}
export default Payment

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
  okButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  okButtonText: {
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
    gap: 8,
  },
  amountInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#333',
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
  currencyText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  modeButton: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  selectedMode: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  modeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  selectedModeText: {
    color: '#fff',
    fontWeight: '600',
  },
  participantsList: {
    gap: 12,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  participantInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participantName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  disabledText: {
    color: '#999',
  },
  shareAmount: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  amountInputSmall: {
    width: 80,
    height: 36,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 14,
    textAlign: 'right',
  },
  sharesInput: {
    width: 50,
    height: 36,
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 6,
    paddingHorizontal: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  sharesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
})