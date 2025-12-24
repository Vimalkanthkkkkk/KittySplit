import { StyleSheet, Text, View, ScrollView } from 'react-native'
import React, { useEffect, useState, useMemo } from 'react'
import { useLocalSearchParams } from 'expo-router'
import { useDispatch, useSelector } from "react-redux";
import { RootState, setuserId } from '@/components/ui/CombinedStore';
import { Owedlist } from '@/components/ui/types';

const ExpenseDetailScreen = () => {
  type ParticipantDetail = {
    SumofShares: number;
    Income: number;
    ParticipantToparticipantTotal: Map<string, number>;
    Total_owes: number;
    Total_Owed: number;
    Balance: number;
  }

  type Settlement = {
    from: string;
    to: string;
    amount: number;
  }

  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useDispatch();

  useEffect(() => {
    if (id) {
      dispatch(setuserId(id));
    }
  }, [id, dispatch]);

  const currentId = useSelector((state: RootState) => state?.selectedId?.currentId);
  const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
  const creator = kitties?.find(k => k?.id === Number(currentId))?.Name;
  const kitty = kitties.find(k => k.id === Number(currentId));
  
  const [participantdetail, setParticipantdetail] = useState(new Map<string, ParticipantDetail>());
  const [settlements, setSettlements] = useState<Settlement[]>([]);

  useEffect(() => {
    if (!kitty || !kitty.Participants || !kitty.kitties) {
      return;
    }

    const participantMap = new Map<string, ParticipantDetail>();
    kitty.Participants.forEach(participant => {
      participantMap.set(participant, {
        SumofShares: 0,
        Income: 0,
        ParticipantToparticipantTotal: new Map<string, number>(),
        Total_owes: 0,
        Total_Owed: 0,
        Balance: 0
      });
    });

    kitty.kitties.forEach(expense => {
      if (!expense.Details) {
        return;
      }
      expense.Details.forEach(detail => {
        const participant = participantMap.get(detail.name);
        if (participant) {
          if (expense.type === "Income") {
            participant.SumofShares -= detail.amount;
            participant.Income += detail.amount;
          } else if (expense.type === "Expense") {
            participant.SumofShares += detail.amount;
          }
        } else {
        }
      });
    });

    kitty.Participants.forEach(payer => {
      const payerDetail = participantMap.get(payer);
      if (!payerDetail) {
        return;
      }
      kitty.kitties.forEach(expense => {
        if (expense.WhoPaid === payer && expense.Details) {
          expense.Details.forEach(detail => {
            if (detail.name !== payer) {
              const currentAmount = payerDetail.ParticipantToparticipantTotal.get(detail.name) || 0;
              if (expense.type === "Expense") {
                payerDetail.ParticipantToparticipantTotal.set(
                  detail.name, 
                  currentAmount + detail.amount
                );
              } else if (expense.type === "Income") {
                payerDetail.ParticipantToparticipantTotal.set(
                  detail.name, 
                  currentAmount - detail.amount
                );
              } else if (expense.type === "Transfer") {
                payerDetail.ParticipantToparticipantTotal.set(
                  detail.name, 
                  currentAmount + detail.amount
                );
              }
            } else {
            }
          });
        }
      });
    });

    participantMap.forEach((v, k) => {
      v.ParticipantToparticipantTotal.forEach((val, key) => {
      });
    });

    const myprocessedPairs = new Set<string>();
    const myfinalOwedMap = new Map<string, Owedlist>();
    
    kitty.Participants.forEach(payer => {
      const payerinfo = participantMap.get(payer);
      if (!payerinfo) {
        return;
      }
      payerinfo.ParticipantToparticipantTotal.forEach((amount, name) => {
        const mypairKey = `${payer}-${name}`;
        const myreversePairKey = `${name}-${payer}`;
        if (myprocessedPairs.has(mypairKey) || myprocessedPairs.has(myreversePairKey)) {
          return;
        }
        const otherPersonDetail = participantMap.get(name);
        if (!otherPersonDetail) {
          return;
        }
        const otherpart = otherPersonDetail.ParticipantToparticipantTotal.get(payer) || 0;
        if (amount < 0 && otherpart < 0) {
          if (Math.abs(amount) > Math.abs(otherpart)) {
            myfinalOwedMap.set(mypairKey, {
              Amount: Math.abs(amount) - Math.abs(otherpart),
              Who: name,
              Settled: false
            });
          } else if (Math.abs(otherpart) > Math.abs(amount)) {
            myfinalOwedMap.set(myreversePairKey, {
              Amount: Math.abs(otherpart) - Math.abs(amount),
              Who: payer,
              Settled: false
            });
          }
        } else if (amount < 0) {
          myfinalOwedMap.set(mypairKey, {
            Amount: Math.abs(amount) + otherpart, 
            Who: name,
            Settled: false
          });
        } else if (otherpart < 0) {
          myfinalOwedMap.set(myreversePairKey, {
            Amount: amount + Math.abs(otherpart), 
            Who: payer,
            Settled: false
          });
        } else if (amount > otherpart) {
          const otherowedtome = amount - otherpart;
          myfinalOwedMap.set(myreversePairKey, {
            Amount: otherowedtome,
            Who: payer,
            Settled: false
          });
        } else if (otherpart > amount) {
          const iowedtothem = otherpart - amount;
          myfinalOwedMap.set(mypairKey, {
            Amount: iowedtothem,
            Who: name,
            Settled: false
          });
        }        
        myprocessedPairs.add(mypairKey);
        myprocessedPairs.add(myreversePairKey);
      });
    });

    myfinalOwedMap.forEach((value, key) => {
      const [debtor, creditor] = key.split("-");
      const debtorInfo = participantMap.get(debtor);
      if (debtorInfo) {
        debtorInfo.Total_owes += value.Amount;
      } else {
      }
      const creditorInfo = participantMap.get(creditor);
      if (creditorInfo) {
        creditorInfo.Total_Owed += value.Amount;
      } else {
      }
    });

    participantMap.forEach((detail, participant) => {
      detail.Balance = detail.Total_Owed - detail.Total_owes;
    });

    let totalBalance = 0;
    participantMap.forEach((value) => {
      totalBalance += value.Balance;
    });
    if (Math.abs(totalBalance) > 0.01) {
      const creatorInfo = participantMap.get(String(creator));
      if (creatorInfo) {
        creatorInfo.Balance -= totalBalance;
      } else {
      }
    }

    let verificationTotal = 0;
    participantMap.forEach((value) => {
      verificationTotal += value.Balance;
    });
    
    if (Math.abs(verificationTotal) < 0.01) {
      console.log(" ✅ Total balance is zero - settlement is valid");
    } else {
      console.log("❌ Total balance is not zero - something is wrong:", verificationTotal);
    }

    setParticipantdetail(participantMap);

    const calculateOptimalSettlements = () => {
      const payers = new Map<string, number>(); 
      const recipients = new Map<string, number>(); 
      
      participantMap.forEach((value, key) => {
        if (value.Balance < -0.01) {
          payers.set(key, Math.abs(value.Balance));
        } else if (value.Balance > 0.01) {
          recipients.set(key, value.Balance);
        }
      });

      const settlementList: Settlement[] = [];

      const payerEntries = Array.from(payers.entries()).sort((a, b) => b[1] - a[1]); 
      const recipientEntries = Array.from(recipients.entries()).sort((a, b) => b[1] - a[1]); 

      let payerIndex = 0;
      let recipientIndex = 0;

      while (payerIndex < payerEntries.length && recipientIndex < recipientEntries.length) {
        const [payerName, payerAmount] = payerEntries[payerIndex];
        const [recipientName, recipientAmount] = recipientEntries[recipientIndex];
        const settlementAmount = Math.min(payerAmount, recipientAmount);
        
        if (settlementAmount > 0.01) {
          settlementList.push({
            from: payerName,
            to: recipientName,
            amount: settlementAmount
          });

          payerEntries[payerIndex][1] -= settlementAmount;
          recipientEntries[recipientIndex][1] -= settlementAmount;
        }

        if (payerEntries[payerIndex][1] <= 0.01) {
          payerIndex++;
        }
        if (recipientEntries[recipientIndex][1] <= 0.01) {
          recipientIndex++;
        }
      }

      return settlementList;
    };

    const optimalSettlements = calculateOptimalSettlements();
    setSettlements(optimalSettlements);

  }, [kitty, creator]);
  const totals = useMemo(() => {
    if (!kitty || !kitty.kitties) {
      return {
        totalGroupCost: 0,
        totalGroupIncome: 0,
        userCost: 0,
        totalPaidByUser: 0,
        totalReceivedByUser: 0,
        userOwed: 0,
        userOwes: 0,
        userNetBalance: 0
      };
    }

    const totalGroupCost = kitty.kitties
      .filter(expense => expense.type === "Expense")
      .reduce((sum, expense) => sum + expense.HowMuch, 0);

    const totalGroupIncome = kitty.kitties
      .filter(expense => expense.type === "Income")
      .reduce((sum, expense) => sum + expense.HowMuch, 0);

    const userDetail = participantdetail.get(String(creator));

    const totalPaidByUser = kitty.kitties
      .filter(expense => expense.WhoPaid === creator && expense.type === "Expense")
      .reduce((sum, expense) => sum + expense.HowMuch, 0);

    const totalReceivedByUser = kitty.kitties
      .filter(expense => expense.WhoPaid === creator && expense.type === "Income")
      .reduce((sum, expense) => sum + expense.HowMuch, 0);

    return {
      totalGroupCost,
      totalGroupIncome,
      userCost: userDetail?.SumofShares || 0,
      totalPaidByUser,
      totalReceivedByUser,
      userOwed: userDetail?.Total_Owed || 0,
      userOwes: userDetail?.Total_owes || 0,
      userNetBalance: userDetail?.Balance || 0
    };
  }, [kitty, participantdetail, creator]);

  if (!kitty) {
    return (
      <View style={styles.container}>
        <Text>No kitty found with ID: {currentId}</Text>
      </View>
    );
  }

  const currency = kitty.initial?.Currency?.split('-')[1] || '$';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.summarySection}>
        <Text style={styles.title}>Expense Summary</Text>
        <Text style={styles.summaryText}>
          Total group expenses: {currency}{totals.totalGroupCost.toFixed(2)}
        </Text>
        {totals.totalGroupIncome > 0 && (
          <Text style={styles.summaryText}>
            Total group income: {currency}{totals.totalGroupIncome.toFixed(2)}
          </Text>
        )}
        <Text style={styles.summaryText}>
          Your share of expenses: {currency}{Math.max(totals.userCost, 0).toFixed(2)}
        </Text>
        <Text style={styles.summaryText}>
          You've paid: {currency}{totals.totalPaidByUser.toFixed(2)}
        </Text>
        {totals.totalReceivedByUser > 0 && (
          <Text style={styles.summaryText}>
            You've received: {currency}{totals.totalReceivedByUser.toFixed(2)}
          </Text>
        )}
        <Text style={[
          styles.balanceText,
          { color: totals.userNetBalance >= 0 ? 'green' : 'red' }
        ]}>
          Your Net Balance: {currency}{totals.userNetBalance.toFixed(2)}
        </Text>
        <Text style={styles.balanceExplanation}>
          {totals.userNetBalance > 0 
            ? "You are owed this amount" 
            : totals.userNetBalance < 0 
            ? "You owe this amount" 
            : "You're all settled up!"}
        </Text>
      </View>

      <View style={styles.settlementSection}>
        <Text style={styles.sectionTitle}>Settlement Plan</Text>
        {settlements.length === 0 ? (
          <Text style={styles.noDebtsText}>All debts are settled!</Text>
        ) : (
          <>
            <Text style={styles.settlementIntro}>
              To settle all debts with minimum transactions:
            </Text>
            {settlements.map((settlement, index) => (
              <View key={index} style={styles.settlementCard}>
                <Text style={styles.settlementText}>
                  {settlement.from} pays {settlement.to}: {currency}{settlement.amount.toFixed(2)}
                </Text>
              </View>
            ))}
            <Text style={styles.settlementFooter}>
              Total transactions needed: {settlements.length}
            </Text>
          </>
        )}
      </View>

      <View style={styles.participantSection}>
        <Text style={styles.sectionTitle}>Individual Balances</Text>
        {Array.from(participantdetail.entries()).map(([participant, detail]) => (
          <View key={participant} style={styles.participantCard}>
            <Text style={styles.participantName}>
              {participant} {participant === creator ? '(You)' : ''}
            </Text>
            <Text>Share of expenses: {currency}{Math.max(detail.SumofShares, 0).toFixed(2)}</Text>
            {detail.Income > 0 && (
              <Text>Income received: {currency}{detail.Income.toFixed(2)}</Text>
            )}
            <Text style={[
              styles.balance,
              { color: detail.Balance >= 0 ? 'green' : 'red' }
            ]}>
              Net Balance: {currency}{detail.Balance.toFixed(2)}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5'
  },
  summarySection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333'
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333'
  },
  summaryText: {
    fontSize: 16,
    marginBottom: 8,
    color: '#555'
  },
  balanceText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  balanceExplanation: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    marginTop: 4
  },
  settlementSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  settlementIntro: {
    fontSize: 16,
    marginBottom: 12,
    color: '#555'
  },
  settlementCard: {
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50'
  },
  settlementText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2e7d32'
  },
  settlementFooter: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4caf50',
    marginTop: 8,
    textAlign: 'center'
  },
  participantSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  participantCard: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff'
  },
  participantName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#333'
  },
  balance: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4
  },
  noDebtsText: {
    fontSize: 16,
    color: 'green',
    textAlign: 'center',
    fontWeight: 'bold',
    padding: 20
  }
});

export default ExpenseDetailScreen;