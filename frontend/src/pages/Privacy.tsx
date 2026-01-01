import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <div className="min-h-screen px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-light mb-6">隐私与数据流</h1>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
          <section>
            <h2 className="text-lg font-medium mb-3">文本处理</h2>
            <p className="text-gray-700 text-sm leading-relaxed">
              你在释放页面输入的文字<strong>默认不上传</strong>到服务器。文本仅存在于浏览器的内存中（React state），当你点击"释放"按钮后，文本会被立即销毁，不会保存到 localStorage、sessionStorage、IndexedDB 或任何持久化存储。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium mb-3">服务器收集的数据</h2>
            <p className="text-gray-700 text-sm leading-relaxed mb-2">
              服务器仅收集以下<strong>不可逆的统计数值</strong>：
            </p>
            <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-4">
              <li>情绪强度（0-10 的整数）</li>
              <li>标签（从预设枚举中选择，最多3个）</li>
              <li>投票选项（你选择的选项ID）</li>
              <li>客户端日期（YYYY-MM-DD，用于去重和统计）</li>
              <li>匿名ID（UUID，仅用于去重，不绑定任何可识别信息）</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-medium mb-3">服务器不收集的数据</h2>
            <ul className="list-disc list-inside text-gray-700 text-sm space-y-1 ml-4">
              <li>释放页面的文本内容</li>
              <li>手机号、邮箱等联系方式</li>
              <li>社交账号ID</li>
              <li>精确地理位置</li>
              <li>设备指纹信息</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-medium mb-3">匿名ID</h2>
            <p className="text-gray-700 text-sm leading-relaxed">
              首次访问时会生成一个随机的 UUID 作为匿名ID，存储在本地浏览器的 localStorage 中。此ID仅用于防止重复投票和统计去重，不包含任何可识别你身份的信息，也不会与任何外部账号关联。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium mb-3">数据保留策略</h2>
            <p className="text-gray-700 text-sm leading-relaxed">
              统计数值（强度分布、标签分布、投票聚合结果）会长期保留用于趋势分析。这些数据是聚合的、不可逆的，无法追溯到个人。如果你的浏览器清除了 localStorage，你将被视为新用户。
            </p>
          </section>

          <section>
            <h2 className="text-lg font-medium mb-3">技术实现</h2>
            <p className="text-gray-700 text-sm leading-relaxed">
              前端使用 React state 管理文本输入，提交时通过 API 仅发送统计数值，不发送文本字段。后端API不接受文本字段，且日志不会记录请求体，避免意外泄露。
            </p>
          </section>

          <section className="pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              最后更新: 2024年
            </p>
          </section>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700 underline">
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}

