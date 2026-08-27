import convict from 'convict'

const config = convict({
  env: {
    doc: 'The application environment.',
    format: ['production', 'sandbox', 'development', 'test'],
    default: 'sandbox',
    env: 'NODE_ENV',
  },
  settings: {
    accountId: {
      doc: 'Converge account ID',
      format: String,
      default: '',
    },
    userId: {
      doc: 'Converge user ID',
      format: String,
      default: '',
    },
    pin: {
      doc: 'Converge PIN',
      format: String,
      default: '',
    },
    endpoint: {
      doc: 'Converge API endpoint',
      format: String,
      default: 'https://api.demo.convergepay.com/VirtualMerchantDemo/processxml.do',
    },
  },
})

const env = config.get('env')
const settingsName = env === 'production' ? env : 'sandbox'

config.loadFile(`./settings/${settingsName}.json`)
config.validate({ allowed: 'strict' })

export default config
