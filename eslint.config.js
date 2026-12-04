import { defineConfig } from 'eslint/config'
import * as config from '@lvce-editor/eslint-config'

export default defineConfig([
  ...config.default,
  ...config.recommendedActions,
  ...config.recommendedNode,
  {
    // Transport tests exercise the JSON-RPC messages before the RPC layer handles them.
    files: [
      'test/FixElectronParameters.test.ts',
      'test/FixNodeParameters.test.ts',
      'test/GetTransferrablesNode.test.ts',
      'test/IpcChildWithElectronWindow.test.ts',
      'test/IpcChildWithRendererProcess2.test.ts',
    ],
    rules: { 'rpc/no-manual-json-rpc-messages': 'off' },
  },
  {
    rules: {
      'jest/no-restricted-jest-methods': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/prefer-readonly-parameter-types': 'off',
      'n/no-unsupported-features/es-syntax': 'off',
      'n/no-extraneous-import': 'off',
      'unicorn/no-array-method-this-argument': 'off',
      'github-actions/ci-versions': 'off',
      'markdown/heading-increment': 'off',
      'n/no-unsupported-features/node-builtins': 'off',
    },
  },
  {
    ignores: ['src/index.d.ts'],
  },
])
