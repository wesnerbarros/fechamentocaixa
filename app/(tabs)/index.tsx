import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useRef, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import MaskInput, { Masks } from 'react-native-mask-input';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { useThemeColor } from '@/hooks/useThemeColor';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

interface PaymentSource {
  id: string;
  name: string;
  amount: number;
  negative?: boolean;
}

export default function MoneyReconciliationScreen() {
  const [cashierName, setCashierName] = useState('');
  const [date, setDate] = useState(new Date());
  const [cashFlowAmount, setCashFlowAmount] = useState('');
  const captureRef = useRef<ViewShot>(null);

  // Pagamentos disponíveis 
  // edite aqui para adicionar ou remover fontes de pagamento
  // e definir se aceitam valores negativos (descontos/despesas)
  // Exemplo: { id: '1', name: 'Cielo', amount: 0 }
  // Se a fonte aceita valores negativos, adicione a propriedade negative: true
  // Exemplo: { id: '10', name: 'Sangria', amount: 0, negative: true }
  // Isso permitirá que o usuário insira valores negativos para essa fonte
  // e os considere como despesas ou descontos no fechamento de caixa.
  // As fontes de pagamento são exibidas na ordem em que são definidas aqui.
  // Você pode adicionar ou remover fontes conforme necessário.
  // As fontes com negative: true serão tratadas como despesas/descontos
  // e serão exibidas separadamente no resumo final.
  // As fontes sem negative: true serão tratadas como receitas.
  // As fontes com negative: true serão exibidas com cor vermelha
  // e as fontes sem negative: true serão exibidas com cor verde.
  // As fontes de pagamento são exibidas em uma lista onde o usuário pode inserir os valores
  // recebidos ou despesas/descontos para cada fonte.
  // O total recebido é calculado automaticamente com base nos valores inseridos.
  // O fluxo de caixa é inserido separadamente e o aplicativo calcula a diferença
  const [paymentSources, setPaymentSources] = useState<PaymentSource[]>([
    { id: '1', name: 'Getnet', amount: 0 },
    { id: '2', name: 'Safra', amount: 0 },
    { id: '3', name: 'Safra', amount: 0 },
    { id: '4', name: 'Cielo', amount: 0 },
    { id: '5', name: 'Pix', amount: 0 },
    { id: '6', name: 'Premmia', amount: 0 },
    { id: '7', name: 'CTF', amount: 0 },
    { id: '8', name: 'AGGILI', amount: 0 },
    { id: '9', name: 'PREF', amount: 0 },
    { id: '10', name: 'Notas Prazo', amount: 0 },
    { id: '11', name: 'Outro', amount: 0 },
    { id: '12', name: 'Outro', amount: 0 },
    { id: '13', name: 'Sangria', amount: 0 },
    { id: '14', name: 'Desconto', amount: 0, negative: true },
    { id: '15', name: 'Despesas', amount: 0, negative: true },
  ]);

  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');

  // Theme-aware colors for negative values and borders
  const negativeColor = '#F44336';
  const positiveColor = '#4CAF50';
  const borderColor = useThemeColor({ light: '#E0E0E0', dark: '#404040' }, 'icon');
  const sectionBackgroundColor = useThemeColor({ light: 'rgba(0,0,0,0.05)', dark: 'rgba(255,255,255,0.05)' }, 'background');
  const summaryBackgroundColor = useThemeColor({ light: 'rgba(0,0,0,0.1)', dark: 'rgba(255,255,255,0.1)' }, 'background');

  const updatePaymentSource = (id: string, amount: string) => {
    let numericAmount = parseFloat(amount.replace(',', '.')) || 0;

    // Find the source to check if it accepts negative values
    const source = paymentSources.find(s => s.id === id);

    // If the field doesn't accept negative values, ensure it's positive
    if (source && !source.negative && numericAmount < 0) {
      numericAmount = Math.abs(numericAmount);
    }

    setPaymentSources(prev =>
      prev.map(source =>
        source.id === id ? { ...source, amount: numericAmount } : source
      )
    );
  };

  const getTotalReceived = () => {
    return paymentSources.reduce((total, source) => {
      return total + (source.negative ? -source.amount : source.amount);
    }, 0);
  };

  const getDifference = () => {
    const cashFlow = parseFloat(cashFlowAmount.replace(',', '.')) || 0;
    return getTotalReceived() - cashFlow;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const generateShareText = () => {
    const totalReceived = getTotalReceived();
    const cashFlow = parseFloat(cashFlowAmount.replace(',', '.')) || 0;
    const difference = getDifference();

    let text = `📊 FECHAMENTO DE CAIXA\n\n Auto Posto Vila Rossi`;
    text += `👤 Operador: ${cashierName || 'Não informado'}\n`;
    text += `📅 Data: ${date}\n\n`;
    text += `💰 RECEBIMENTOS:\n`;

    // Positive values (income)
    paymentSources.forEach(source => {
      if (source.amount !== 0 && !source.negative) {
        text += `• ${source.name}: ${formatCurrency(source.amount)}\n`;
      }
    });

    text += `\n💸 DESCONTOS/DESPESAS:\n`;

    // Negative values (expenses/discounts)
    paymentSources.forEach(source => {
      if (source.amount !== 0 && source.negative) {
        text += `• ${source.name}: ${formatCurrency(source.amount)}\n`;
      }
    });

    text += `\n📈 RESUMO:\n`;
    text += `Total Recebido: ${formatCurrency(totalReceived)}\n`;
    text += `Fluxo de Caixa: ${formatCurrency(cashFlow)}\n`;
    text += `Diferença: ${formatCurrency(difference)}\n`;

    if (difference > 0) {
      text += `✅ Sobra de: ${formatCurrency(difference)}`;
    } else if (difference < 0) {
      text += `⚠️ Falta: ${formatCurrency(Math.abs(difference))}`;
    } else {
      text += `✅ Caixa fechado corretamente!`;
    }

    return text;
  };

  const handleShare = async () => {
    if (!cashierName.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o nome do operador de caixa.');
      return;
    }

    try {
      const shareText = generateShareText();

      // Try native Share API first (more reliable)
      try {
        await Share.share({
          message: shareText,
          title: 'Fechamento de Caixa'
        });
        return;
      } catch (shareError) {
        console.log('Native share failed, trying Expo sharing...');
      }

      // Fallback to Expo sharing with file
      if (await Sharing.isAvailableAsync()) {
        const fileUri = `${FileSystem.documentDirectory}fechamento_caixa.txt`;
        await FileSystem.writeAsStringAsync(fileUri, shareText);

        await Sharing.shareAsync(fileUri, {
          dialogTitle: 'Compartilhar Fechamento de Caixa'
        });
      } else {
        Alert.alert('Erro', 'Compartilhamento não disponível neste dispositivo.');
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
      Alert.alert('Erro', 'Não foi possível compartilhar os dados.');
    }
  };

  const handleShareScreenshot = async () => {
    if (!cashierName.trim()) {
      Alert.alert('Atenção', 'Por favor, informe o nome do operador de caixa.');
      return;
    }

    try {
      // Use ViewShot's capture method
      const uri = await captureRef.current?.capture?.();

      if (!uri) {
        throw new Error('Failed to capture screenshot');
      }

      console.log('Screenshot captured at:', uri);

      // Check if file exists and has content
      const fileInfo = await FileSystem.getInfoAsync(uri);
      console.log('File info:', fileInfo);

      if (!fileInfo.exists || (fileInfo.size && fileInfo.size < 1000)) {
        throw new Error('Screenshot file is too small or does not exist');
      }

      // Share the screenshot
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          dialogTitle: 'Compartilhar Comprovante Visual',
          mimeType: 'image/png'
        });
      } else {
        // Fallback to native share
        await Share.share({
          message: `Comprovante Visual - Fechamento de Caixa`,
          url: uri,
          title: 'Comprovante Visual - Fechamento de Caixa'
        });
      }
    } catch (error) {
      console.error('Erro ao capturar/compartilhar screenshot:', error);

      // Fallback: Create a rich text receipt instead
      Alert.alert(
        'Captura de Tela Indisponível',
        'A captura de tela não funcionou. Deseja compartilhar um comprovante de texto formatado?',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Sim, Compartilhar Texto',
            onPress: async () => {
              const shareText = generateShareText();
              const receiptText = `
╔═══════════════════════════════════════╗
║             COMPROVANTE               ║
║         FECHAMENTO DE CAIXA           ║
╠═══════════════════════════════════════╣

${shareText}

╠═══════════════════════════════════════╣
║ Gerado em: ${new Date().toLocaleString('pt-BR')}        ║
║ App: Soma Caixa                       ║
╚═══════════════════════════════════════╝
              `;

              try {
                await Share.share({
                  message: receiptText,
                  title: 'Comprovante de Fechamento de Caixa'
                });
              } catch (shareError) {
                Alert.alert('Erro', 'Não foi possível compartilhar o comprovante.');
              }
            }
          }
        ]
      );
    }
  };


  const onChange = (_event: any, selectedDate: any) => {
    const currentDate = selectedDate;
    setDate(currentDate);
  };

  const showMode = (currentMode: 'date' | 'time') => {
    DateTimePickerAndroid.open({
      value: date,
      onChange,
      mode: currentMode,
      is24Hour: true,
    });
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const showTimepicker = () => {
    showMode('time');
  };

  // Função para resetar todos os campos com confirmação
  const handleReset = () => {
    Alert.alert(
      'Limpar Valores',
      'Tem certeza que deseja limpar todos os valores?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: () => {
            setCashierName('');
            setCashFlowAmount('');
            setPaymentSources(paymentSources.map(source => ({ ...source, amount: 0 })));
          }
        }
      ]
    );
  };

  const loadPaymentSources = async () => {
    try {
      const savedSources = await AsyncStorage.getItem('paymentSources');
      if (savedSources) {
        setPaymentSources(JSON.parse(savedSources));
      }
    } catch (error) {
      console.error('Failed to load payment sources:', error);
    }
  };

  const savePaymentSources = async (sources: PaymentSource[]) => {
    try {
      await AsyncStorage.setItem('paymentSources', JSON.stringify(sources));
    } catch (error) {
      console.error('Failed to save payment sources:', error);
    }
  };

  const addPaymentSource = () => {
    const newSource: PaymentSource = {
      id: (paymentSources.length + 1).toString(),
      name: 'Novo',
      amount: 0,
    };
    const updatedSources = [...paymentSources, newSource];
    setPaymentSources(updatedSources);
    savePaymentSources(updatedSources);
  };

  const removePaymentSource = (id: string) => {
    Alert.alert(
      'Remover Fonte de Pagamento',
      'Tem certeza que deseja remover esta fonte de pagamento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            const updatedSources = paymentSources.filter(source => source.id !== id);
            setPaymentSources(updatedSources);
            savePaymentSources(updatedSources);
          }
        }
      ]
    );
  };

  React.useEffect(() => {
    loadPaymentSources();
  }, []);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      <ScrollView style={[styles.container, { backgroundColor }]}>
        <ViewShot ref={captureRef} style={[styles.captureContainer, { backgroundColor }]} options={{ format: 'png', quality: 1.0 }}>
          <ThemedView style={[styles.header, { borderBottomColor: borderColor }]}>
            <ThemedText type="title" style={styles.headerTitle}>Soma Caixa - Auto Posto Vila Rossi</ThemedText>

            <View style={styles.headerInfo}>
              <View style={styles.inputGroup}>

                <ThemedText style={styles.label}>Data:</ThemedText>
                <TextInput
                  style={[styles.input, { color: textColor, borderColor: borderColor }]}
                  onPress={showDatepicker}
                  placeholder="dd/mm/aaaa"
                  value={date.toLocaleDateString('pt-BR')}
                  placeholderTextColor={textColor + '80'}
                />

              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={styles.label}>Operador:</ThemedText>
                <TextInput
                  style={[styles.input, { color: textColor, borderColor: borderColor }]}
                  value={cashierName}
                  onChangeText={setCashierName}
                  placeholder="Nome do operador"
                  placeholderTextColor={textColor + '80'}
                />
              </View>
            </View>
          </ThemedView>

          <ThemedView style={[styles.section, { backgroundColor: sectionBackgroundColor }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Valores do Caixa</ThemedText>
            <ThemedText style={[styles.sectionSubtitle, { color: iconColor }]}>
              📈 Valores positivos: receitas • 📉 Valores negativos: descontos/despesas
            </ThemedText>

            {paymentSources.map((source) => (
              <View key={source.id} style={styles.paymentRow}>
                <TextInput
                  style={[styles.paymentLabel, { color: textColor, borderColor: borderColor }]}
                  value={source.name}
                  onChangeText={(text) => {
                    const updatedSources = paymentSources.map((s) =>
                      s.id === source.id ? { ...s, name: text } : s
                    );
                    setPaymentSources(updatedSources);
                    savePaymentSources(updatedSources);
                  }}
                  placeholder="Nome da Fonte"
                  placeholderTextColor={textColor + '80'}
                />
                <MaskInput
                  style={[
                    styles.paymentInput,
                    { color: textColor, borderColor: source.negative ? negativeColor : borderColor },
                    source.negative && { backgroundColor: negativeColor + '10' }
                  ]}
                  value={source.amount !== 0 ? formatCurrency(source.amount) : ''}
                  onChangeText={(masked, unmasked) => {
                    let numeric = parseFloat(unmasked.replace(/^0+/, '')) / 100 || 0;
                    updatePaymentSource(source.id, numeric.toString());
                  }}
                  mask={Masks.BRL_CURRENCY}
                  placeholder={source.negative ? "-0,00" : "0,00"}
                  placeholderTextColor={textColor + '80'}
                  keyboardType="numeric"
                />
                <TouchableOpacity onPress={() => {
                  const updatedSources = paymentSources.map((s) =>
                    s.id === source.id ? { ...s, negative: !s.negative } : s
                  );
                  setPaymentSources(updatedSources);
                  savePaymentSources(updatedSources);
                }}>
                  <Ionicons
                    name={source.negative ? "remove-circle-outline" : "add-circle-outline"}
                    size={24}
                    color={source.negative ? negativeColor : positiveColor}
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => removePaymentSource(source.id)}>
                  <Ionicons name="trash-outline" size={24} color={negativeColor} />
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity style={[styles.addButton, { backgroundColor: positiveColor }]} onPress={addPaymentSource}>
              <Ionicons name="add-outline" size={24} color="white" />
              <ThemedText style={[styles.addButtonText, { color: 'white' }]}>Adicionar Fonte</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ThemedView style={[styles.section, { backgroundColor: sectionBackgroundColor }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Fluxo de Caixa</ThemedText>
            <MaskInput
              style={[styles.cashFlowInput, { color: textColor, borderColor: borderColor }]}
              value={cashFlowAmount !== '' ? formatCurrency(Number(cashFlowAmount)) : ''}
              onChangeText={(masked, unmasked) => {
                let numeric = parseFloat(unmasked.replace(/^0+/, '')) / 100 || '';
                setCashFlowAmount(numeric === '' ? '' : numeric.toString());
              }}
              mask={Masks.BRL_CURRENCY}
              placeholder="Valor do fluxo de caixa"
              placeholderTextColor={textColor + '80'}
              keyboardType="numeric"
            />
          </ThemedView>

          <ThemedView style={[styles.summarySection, { backgroundColor: summaryBackgroundColor }]}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Resumo</ThemedText>

            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Total Recebido:</ThemedText>
              <ThemedText style={[styles.summaryValue, { color: tintColor }]}>
                {formatCurrency(getTotalReceived())}
              </ThemedText>
            </View>

            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>Fluxo de Caixa:</ThemedText>
              <ThemedText style={styles.summaryValue}>
                {formatCurrency(parseFloat(cashFlowAmount.replace(',', '.')) || 0)}
              </ThemedText>
            </View>

            <View style={[styles.summaryRow, styles.differenceRow, { borderTopColor: borderColor }]}>
              <ThemedText style={[styles.summaryLabel, styles.differenceLabel]}>Diferença:</ThemedText>
              <ThemedText style={[
                styles.summaryValue,
                styles.differenceValue,
                { color: getDifference() >= 0 ? positiveColor : negativeColor }
              ]}>
                {formatCurrency(getDifference())}
              </ThemedText>
            </View>
          </ThemedView>
        </ViewShot>

        <View style={styles.buttonContainer}>


          <TouchableOpacity
            style={[styles.shareButton, { backgroundColor: tintColor }]}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={24} color={backgroundColor} />
            <ThemedText style={[styles.shareButtonText, { color: backgroundColor }]}>Compartilhar Texto</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shareButton, { backgroundColor: positiveColor }]}
            onPress={handleShareScreenshot}
          >
            <Ionicons name="camera-outline" size={24} color="white" />
            <ThemedText style={[styles.shareButtonText, { color: 'white' }]}>Tirar Foto</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.shareButton, { backgroundColor: '#a52a2aff', width: '100%' }]}
            onPress={handleReset}
          >
            <Ionicons name="refresh-outline" size={24} color={'#fff'} />
            <ThemedText style={[styles.shareButtonText, {}]}>Limpar Valores</ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 16,
  },
  captureContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
  },
  buttonContainer: {
    flexDirection: 'column',
    gap: 12,
    marginTop: 16,
    marginBottom: 32,
    flexWrap: 'wrap',
  },
  header: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'transparent',
  },
  section: {
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingVertical: 8,
  },
  paymentLabel: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  paymentInput: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    fontSize: 16,
    width: 120,
    textAlign: 'right',
    backgroundColor: 'transparent',
  },
  cashFlowInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '600',
    backgroundColor: 'transparent',
  },
  summarySection: {
    marginBottom: 24,
    padding: 20,
    borderRadius: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
  },
  summaryLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  differenceRow: {
    borderTopWidth: 2,
    paddingTop: 12,
    marginTop: 8,
  },
  differenceLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  differenceValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  shareButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
