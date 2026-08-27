import { ConvergeClient } from '../../src/ConvergeClient'

describe('ConvergeClient', () => {
  beforeEach(() => {
    global.fetch = jest.fn() as jest.Mock
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('should authorize a transaction and parse the Converge response', async () => {
    const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => `
        <?xml version="1.0" encoding="UTF-8"?>
        <txn>
          <ssl_result>0</ssl_result>
          <ssl_result_message>APPROVAL</ssl_result_message>
          <ssl_txn_id>TEST-TRANSACTION-ID</ssl_txn_id>
          <ssl_approval_code>ABC123</ssl_approval_code>
        </txn>
      `,
    } as Response)

    const client = new ConvergeClient(
      'https://api.demo.convergepay.com/VirtualMerchantDemo/processxml.do'
    )

    const response = await client.authorize({
      accountId: 'test-account',
      userId: 'test-user',
      pin: 'test-pin',
      amount: 10,
      cardNumber: '4111111111111111',
      expDate: '1230',
      cvv: '123',
    })

    expect(mockFetch).toHaveBeenCalledTimes(1)

    expect(mockFetch).toHaveBeenCalledWith(
      'https://api.demo.convergepay.com/VirtualMerchantDemo/processxml.do',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      })
    )

    const fetchOptions = mockFetch.mock.calls[0][1] as RequestInit
    const body = fetchOptions.body as URLSearchParams

    expect(body.get('xmldata')).toContain('<ssl_transaction_type>ccauthonly</ssl_transaction_type>')
    expect(body.get('xmldata')).toContain('<ssl_amount>10.00</ssl_amount>')
    expect(body.get('xmldata')).toContain('<ssl_card_number>4111111111111111</ssl_card_number>')

    expect(response).toEqual({
      result: '0',
      resultMessage: 'APPROVAL',
      transactionId: 'TEST-TRANSACTION-ID',
      approvalCode: 'ABC123',
    })
  })
})
