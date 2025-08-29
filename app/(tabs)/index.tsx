import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import MaskInput, { createNumberMask } from 'react-native-mask-input';
import { Picker } from '@react-native-picker/picker';
import * as Sharing from 'expo-sharing';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

// Use seus componentes Themed ou substitua por Text e View se não tiver
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';

interface PaymentSource {
  id: string;
  name: string;
  amount: number;
}

export default function MoneyReconciliationScreen() {
  const [cashierName, setCashierName] = useState('');
  const [station, setStation] = useState('');
  const [shift, setShift] = useState('');
  const [date, setDate] = useState(new Date());
  const [cashFlowAmount, setCashFlowAmount] = useState('');
  const [paymentSources, setPaymentSources] = useState<PaymentSource[]>([
    { id: '1', name: 'Getnet', amount: 0 },
    { id: '2', name: 'Safra', amount: 0 },
    { id: '3', name: 'Cielo', amount: 0 },
    { id: '4', name: 'Pix', amount: 0 },
  ]);

  const captureRef = useRef<ViewShot>(null);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const sectionBackgroundColor = useThemeColor(
    { light: 'rgba(0,0,0,0.05)', dark: 'rgba(255,255,255,0.05)' },
    'background'
  );
  const summaryBackgroundColor = useThemeColor(
    { light: 'rgba(0,0,0,0.1)', dark: 'rgba(255,255,255,0.1)' },
    'background'
  );

  const currencyMask = createNumberMask({
    prefix: '',
    delimiter: '.',
    separator: ',',
    precision: 2,
    zeroCents: false,
  });

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);

  const updatePaymentAmount = (id: string, unmasked: string) => {
    const numeric = parseFloat(unmasked) / 100 || 0;
    setPaymentSources(prev => prev.map(s => (s.id === id ? { ...s, amount: numeric } : s)));
  };

  const updateCashFlowAmount = (unmasked: string) => {
    const numeric = parseFloat(unmasked) / 100 || 0;
    setCashFlowAmount(numeric.toString());
  };

  const getTotalReceived = () => paymentSources.reduce((sum, s) => sum + s.amount, 0);
  const getDifference = () => getTotalReceived() - (parseFloat(cashFlowAmount) || 0);

  const generateShareText = () => {
    let text = `📊 FECHAMENTO DE CAIXA\n`;
    text += `👤 Operador: ${cashierName || 'Não informado'}\n`;
    text += `📅 Data: ${date.toLocaleDateString('pt-BR')}\n`;
    text += `⛽ Posto: ${station || 'Não informado'}\n`;
    text += `🕒 Turno: ${shift || 'Não informado'}\n\n`;
    text += `💰 RECEBIMENTOS:\n`;
    paymentSources.forEach(s => (text += `• ${s.name}: ${formatCurrency(s.amount)}\n`));
    text += `\n📈 RESUMO:\n`;
    text += `Total Recebido: ${formatCurrency(getTotalReceived())}\n`;
    text += `Fluxo de Caixa: ${formatCurrency(parseFloat(cashFlowAmount) || 0)}\n`;
    text += `Diferença: ${formatCurrency(getDifference())}\n`;
    return text;
  };

  const handleShareWhatsapp = () => {
    if (!cashierName.trim()) {
      Alert.alert('Atenção', 'Informe o operador de caixa.');
      return;
    }
    const message = generateShareText();
    const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          return Linking.openURL(url);
        } else {
          Alert.alert('Erro', 'WhatsApp não está instalado no dispositivo.');
        }
      })
      .catch(err => Alert.alert('Erro', err.message));
  };

  const handleShareImage = async () => {
    if (captureRef.current) {
      try {
        const uri = await captureRef.current.capture();
        await Sharing.shareAsync(uri);
      } catch (error) {
        Alert.alert('Erro', 'Não foi possível compartilhar a imagem: ' + error);
      }
    }
  };

  const handleReset = () => {
    Alert.alert('Limpar Valores', 'Deseja limpar todos os valores?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar',
        style: 'destructive',
        onPress: () => {
          setCashierName('');
          setStation('');
          setShift('');
          setCashFlowAmount('');
          setPaymentSources(paymentSources.map(s => ({ ...s, amount: 0 })));
        },
      },
    ]);
  };

  const onChangeDate = (_: any, selectedDate: Date | undefined) => setDate(selectedDate || date);
  const showDatepicker = () =>
    DateTimePickerAndroid.open({ value: date, onChange: onChangeDate, mode: 'date', is24Hour: true });

  const addPaymentSource = () => {
    const newSource: PaymentSource = { id: Date.now().toString(), name: 'Novo', amount: 0 };
    setPaymentSources(prev => [...prev, newSource]);
  };

  const removePaymentSource = (id: string) => {
    setPaymentSources(prev => prev.filter(s => s.id !== id));
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      <ScrollView style={[styles.container, { backgroundColor }]}>
        <ViewShot ref={captureRef} style={[styles.captureContainer]} options={{ format: 'png', quality: 1.0 }}>
          <ThemedView style={[styles.header]}>
            <ThemedText type="title" style={styles.headerTitle}>
              FECHAMENTO CAIXA
            </ThemedText>
            <ThemedText type="subtitle" style={{ textAlign: 'center', fontSize: 16, marginBottom: 12 }}>
              REDE YPE - SJC
            </ThemedText>

            {/* Linha: Data + Operador */}
            <View style={styles.headerInfo}>
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>Data:</ThemedText>
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  onPressIn={showDatepicker}
                  value={date.toLocaleDateString('pt-BR')}
                />
              </View>
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>Operador:</ThemedText>
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  value={cashierName}
                  onChangeText={setCashierName}
                />
              </View>
            </View>

            {/* Linha: Posto + Turno */}
            <View style={styles.headerInfo}>
              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>Posto:</ThemedText>
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  value={station}
                  onChangeText={setStation}
                />
              </View>
              <View style={styles.inputGroupSmall}>
                <ThemedText style={styles.label}>Turno:</ThemedText>
                <View style={styles.pickerContainer}>
                  <Picker selectedValue={shift} onValueChange={setShift}>
                    <Picker.Item label="Selecione" value="" />
                    <Picker.Item label="1º T" value="1º T" />
                    <Picker.Item label="2º T" value="2º T" />
                    <Picker.Item label="3º T" value="3º T" />
                  </Picker>
                </View>
              </View>
            </View>
          </ThemedView>

          {/* Valores do Caixa */}
          <ThemedView style={[styles.section, { backgroundColor: sectionBackgroundColor }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Valores do Caixa
            </ThemedText>
            {paymentSources.map(s => (
              <View key={s.id} style={styles.paymentRow}>
                <TextInput
                  style={[styles.paymentLabelNoBorder, { color: textColor }]}
                  value={s.name}
                  onChangeText={t =>
                    setPaymentSources(paymentSources.map(ps => (ps.id === s.id ? { ...ps, name: t } : ps)))
                  }
                />
                <MaskInput
                  style={styles.paymentInput}
                  value={s.amount ? s.amount.toFixed(2).replace('.', ',') : ''}
                  mask={currencyMask}
                  onChangeText={(_, unmasked) => updatePaymentAmount(s.id, unmasked)}
                  keyboardType="numeric"
                  placeholder="0,00"
                />
                <TouchableOpacity onPress={() => removePaymentSource(s.id)}>
                  <Ionicons name="trash-outline" size={24} color="red" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={[styles.addButton, { backgroundColor: '#4CAF50' }]} onPress={addPaymentSource}>
              <Ionicons name="add-outline" size={20} color="white" />
              <ThemedText style={styles.addButtonText}>Adicionar Fonte</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          {/* Fluxo de Caixa */}
          <ThemedView style={[styles.section, { backgroundColor: sectionBackgroundColor }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Fluxo de Caixa
            </ThemedText>
            <MaskInput
              style={styles.cashFlowInput}
              value={cashFlowAmount ? parseFloat(cashFlowAmount).toFixed(2).replace('.', ',') : ''}
              mask={currencyMask}
              onChangeText={(_, unmasked) => updateCashFlowAmount(unmasked)}
              keyboardType="numeric"
              placeholder="0,00"
            />
          </ThemedView>

          {/* Resumo */}
          <ThemedView style={[styles.section, { backgroundColor: summaryBackgroundColor }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Resumo
            </ThemedText>
            <View style={styles.summaryRow}>
              <ThemedText>Total Recebido:</ThemedText>
              <ThemedText>{formatCurrency(getTotalReceived())}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText>Fluxo de Caixa:</ThemedText>
              <ThemedText>{formatCurrency(parseFloat(cashFlowAmount) || 0)}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText>Diferença:</ThemedText>
              <ThemedText
                style={{
                  color: getDifference() < 0 ? 'red' : getDifference() > 0 ? 'green' : 'blue',
                  fontWeight: 'bold',
                }}
              >
                {formatCurrency(getDifference())}
              </ThemedText>
            </View>
          </ThemedView>
        </ViewShot>

        {/* Botões */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.shareButton, { backgroundColor: '#2196F3' }]}
            onPress={handleShareWhatsapp}
          >
            <Ionicons name="share-outline" size={20} color="white" />
            <ThemedText style={styles.shareButtonText}>Compartilhar Whatsapp</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shareButton, { backgroundColor: '#4CAF50', marginTop: 8 }]}
            onPress={handleShareImage}
          >
            <Ionicons name="image-outline" size={20} color="white" />
            <ThemedText style={styles.shareButtonText}>Compartilhar Print</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.shareButton, { backgroundColor: '#a52a2a', marginTop: 8 }]} onPress={handleReset}>
            <Ionicons name="refresh-outline" size={20} color="white" />
            <ThemedText style={styles.shareButtonText}>Limpar Valores</ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, padding: 16 },
  captureContainer: { padding: 16, backgroundColor: 'white' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  headerInfo: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 8 },
  inputGroup: { flex: 1 },
  inputGroupSmall: { flex: 0, width: 120 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 6, padding: 8, fontSize: 16, backgroundColor: 'white' },
  pickerContainer: { borderWidth: 1, borderRadius: 6, backgroundColor: 'white', overflow: 'hidden', height: 40, justifyContent: 'center' },
  section: { padding: 12, marginBottom: 16, borderRadius: 8 },
  sectionTitle: { fontWeight: 'bold', fontSize: 16, textAlign: 'center', marginBottom: 8 },
  paymentRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  paymentLabelNoBorder: { flex: 1, fontSize: 16, paddingVertical: 6, paddingHorizontal: 4 },
  paymentInput: { width: 100, borderWidth: 1, borderRadius: 6, padding: 6, textAlign: 'center', fontSize: 16, backgroundColor: 'white' },
  cashFlowInput: { borderWidth: 1, borderRadius: 6, padding: 8, fontSize: 16, textAlign: 'center', backgroundColor: 'white' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  buttonContainer: { flexDirection: 'column', gap: 12, marginTop: 16, marginBottom: 32 },
  shareButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 8, gap: 8 },
  shareButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 8, borderRadius: 6, gap: 4, marginTop: 8 },
  addButtonText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
});
