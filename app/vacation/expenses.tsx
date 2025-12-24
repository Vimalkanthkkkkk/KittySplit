import { Text, View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import React from 'react';
import AddExpenses from '@/components/ui/AddExpenses';
import { useSelector } from 'react-redux';
import { RootState } from '@/components/ui/CombinedStore';

export default function expenses() {
    const kitties = useSelector((state: RootState) => state?.kitty?.kittiesObjects);
    const currentId = useSelector((state: RootState) => state.selectedId.currentId);
    const kitty = kitties.find(k => k.id === Number(currentId));
    const currency = kitty?.initial?.Currency?.split('-')[1] || '$';

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
                <View style={styles.expensesList}>
                    {kitty?.kitties?.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No expenses yet</Text>
                            <Text style={styles.emptySubtext}>Start by adding your first expense</Text>
                        </View>
                    ) : (
                        kitty?.kitties?.map((expense, index) => (
                            <TouchableOpacity key={index} style={styles.expenseCard}>
                                <View style={styles.expenseHeader}>
                                    <View style={styles.expenseInfo}>
                                        <Text style={styles.expenseTitle}>{expense?.Whatfor || 'Untitled Expense'}</Text>
                                        <Text style={styles.expenseDate}>{expense?.When}</Text>
                                    </View>
                                    <View style={styles.amountContainer}>
                                        <Text style={styles.expenseAmount}>
                                            {currency}{expense?.HowMuch?.toFixed(2)}
                                        </Text>
                                        <Text style={styles.expenseType}>
                                            {expense?.type}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.paymentInfo}>
                                    <Text style={styles.paidBy}>
                                        Paid by <Text style={styles.payerName}>{expense?.WhoPaid}</Text>
                                    </Text>
                                    {expense?.MyShare && expense?.MyShare > 0 && (
                                        <Text style={styles.myShare}>
                                            Your share: {currency}{expense?.MyShare?.toFixed(2)}
                                        </Text>
                                    )}
                                </View>

                                <View style={styles.splitInfo}>
                                    <Text style={styles.splitLabel}>Split details:</Text>
                                    <View style={styles.participantsList}>
                                        {expense?.Details?.map((detail, detailIndex) => (
                                            <View key={detailIndex} style={styles.participantItem}>
                                                <Text style={styles.participantName}>{detail?.name}</Text>
                                                <Text style={styles.participantAmount}>
                                                    {currency}{detail?.amount?.toFixed(2)}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                </View>

                                <View style={styles.expenseFooter}>
                                    <View style={[styles.splitBadge, 
                                        expense?.Everyone ? styles.equalSplit : styles.customSplit]}>
                                        <Text style={styles.splitBadgeText}>
                                            {expense?.Everyone ? 'Equal Split' : 'Custom Split'}
                                        </Text>
                                    </View>
                                    {expense?.type !== 'Expense' && (
                                        <View style={[styles.typeBadge, 
                                            expense?.type === 'Income' ? styles.incomeBadge : styles.transferBadge]}>
                                            <Text style={styles.typeBadgeText}>
                                                {expense?.type}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        ))
                    )}
                </View>
            </ScrollView>
            
            <View style={styles.addExpenseContainer}>
                <AddExpenses />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    scrollContainer: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100, // Space for AddExpenses button
    },
    expensesList: {
        padding: 16,
        gap: 12,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
    },
    expenseCard: {
        backgroundColor: '#ffffff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        borderLeftWidth: 4,
        borderLeftColor: '#007AFF',
    },
    expenseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    expenseInfo: {
        flex: 1,
        marginRight: 12,
    },
    expenseTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#2c3e50',
        marginBottom: 4,
    },
    expenseDate: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    expenseAmount: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    expenseType: {
        fontSize: 12,
        color: '#7f8c8d',
        textTransform: 'uppercase',
        marginTop: 2,
    },
    paymentInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingVertical: 8,
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        paddingHorizontal: 12,
    },
    paidBy: {
        fontSize: 14,
        color: '#666',
    },
    payerName: {
        fontWeight: '600',
        color: '#2c3e50',
    },
    myShare: {
        fontSize: 14,
        fontWeight: '500',
        color: '#e67e22',
    },
    splitInfo: {
        marginBottom: 12,
    },
    splitLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#2c3e50',
        marginBottom: 8,
    },
    participantsList: {
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        padding: 8,
    },
    participantItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
    participantName: {
        fontSize: 14,
        color: '#2c3e50',
        fontWeight: '500',
    },
    participantAmount: {
        fontSize: 14,
        fontWeight: '600',
        color: '#007AFF',
    },
    expenseFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    splitBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    equalSplit: {
        backgroundColor: '#d4edda',
    },
    customSplit: {
        backgroundColor: '#fff3cd',
    },
    splitBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#155724',
    },
    typeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    incomeBadge: {
        backgroundColor: '#d1ecf1',
    },
    transferBadge: {
        backgroundColor: '#e2e3e5',
    },
    typeBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0c5460',
    },
    addExpenseContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e9ecef',
        padding: 16,
    },
});