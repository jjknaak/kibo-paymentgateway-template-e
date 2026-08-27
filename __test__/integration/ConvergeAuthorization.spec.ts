import { CustomGatewayAdapter } from '../../src/CustomGatewayAdapter'
import { mockAdapterContext } from '../../__mocks__/AdapterContext'
import { mockLoggerFactory } from '../../__mocks__/LoggerFactory'

describe('Converge Authorization Integration', () => {
  it('should authorize a real Converge sandbox transaction', async () => {
    const adapter = new CustomGatewayAdapter(mockAdapterContext, mockLoggerFactory())

    const response = await adapter.authorize({
      amount: 10,
      card: {
        numberPart: '341382706525920',
        cvv: '123',
        expireMonth: 12,
        expireYear: 2030,
        cardHolderName: 'Test Customer',
      },
    })

    console.log('Converge authorization response:', response)

    expect(response.responseCode).toBe('0')
    expect(response.isDeclined).toBe(false)
    expect(response.transactionId).toBeTruthy()
    expect(response.authCode).toBeTruthy()
  })
})
