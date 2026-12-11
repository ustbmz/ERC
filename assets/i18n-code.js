/* 代码示例注释词典：键为 data.js sample 字段里的中文片段，值为英文译文。
 * 通过长 key 优先的片段替换，使英文模式下的代码示意区也英文化。 */
(function (global) {
  'use strict';
  global.I18N_CODE = {
    /* 数据字段遗漏项：st.num 与 interfaces[].sig */
    'previewDeposit / previewRedeem 等': 'previewDeposit / previewRedeem etc.',
    'event? 无': 'event? none',
    'code = 0xef0100 ‖ address（23 字节）': 'code = 0xef0100 ‖ address (23 bytes)',
    'gas：每授权 12500，空账户最高 25000': 'gas: 12,500 per authorization, up to 25,000 for empty accounts',
    '信任模型': 'Trust models',
    '非 EIP（开放协议）': 'Not an EIP (open protocol)',
    'HTTP 402 + JSON 报价体': 'HTTP 402 + JSON quote body',
    'X-PAYMENT 请求头': 'X-PAYMENT request header',
    'X-PAYMENT-RESPONSE 响应头': 'X-PAYMENT-RESPONSE response header',
    'evaluator 类型': 'evaluator types',
    /* 代码示例注释 */
    '实现示例：5% 版税': 'Implementation example: 5% royalty',
    '正确返回': 'Correct return',
    '0x1626ba7e;   // 有效': '0x1626ba7e;   // valid',
    '其他任意值或 revert 表示无效': 'any other value or revert means invalid',
    '首次部署账户': 'first-time account deployment',
    '真正要执行的动作': 'the actual action to execute',
    '代付 gas': 'sponsor gas',
    'Bundler 最终调用': 'Bundler final call',
    '伪代码：钱包构造 7702 授权': 'Pseudocode: wallet builds the 7702 authorization',
    '0 表示全链通用': '0 means valid on all chains',
    '要委托的实现合约': 'the implementation contract to delegate to',
    '任意人可代为提交（sender 不必是账户本人）': 'anyone can submit it (sender needn\'t be the account itself)',
    '不能为 null': 'cannot be null',
    '委托后立即执行的动作': 'action executed right after delegation',
    'Agent Card（agentURI 指向的 JSON）示意': 'Agent Card (the JSON pointed to by agentURI) example',
    '自动在借贷协议间调度稳定币收益': 'automatically routes stablecoin yield across lending protocols',
    '注册（示意）': 'Register (example)',
    '全局唯一引用三元组': 'globally unique reference triple',
    '客户端请求': 'Client request',
    '服务端报价': 'Server quote',
    '0.01 USDC（6 位小数）': '0.01 USDC (6 decimals)',
    '客户端签名后重试': 'Client retries after signing',
    '签名载荷': 'signed payload',
    '结算成功': 'Settlement successful',
    'Job 生命周期（示意）': 'Job lifecycle (example)',
    '资金进入 escrow': 'funds enter escrow',
    '服务方交付': 'provider delivers',
    '放款给 provider 或退款给 client': 'payout to provider or refund to client',
    '逾期未提交/未验收': 'not submitted / not accepted before expiry',
    '资金自动退回 client': 'funds auto-refunded to client',
    'hook 扩展点：竞价、信誉门槛、里程碑分账、KYC、保险': 'hook extension points: bidding, reputation gates, milestone splits, KYC, insurance'
  };
  global.I18N_DICT = Object.assign({}, global.I18N_DICT || {}, global.I18N_CODE);
})(window);
