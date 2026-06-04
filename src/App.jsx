import { useMemo, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

async function callApi(path, options = {}, token = '') {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || json.error || 'request failed');
  return json;
}

export default function App() {
  const [email, setEmail] = useState('admin@spc.local');
  const [password, setPassword] = useState('demo1234');
  const [token, setToken] = useState('');
  const [devices, setDevices] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [sites, setSites] = useState([]);
  const [deviceForm, setDeviceForm] = useState({
    deviceId: '07B0001',
    siteKey: '07',
    type: 'B',
    deviceKey: '0001',
    name: '현장 정압기 1',
    description: '배관 1구역 정압기',
    location: '서울 중구 테스트 현장',
    latitude: '37.575779',
    longitude: '126.976822',
    statusUse: 'Active',
    installDate: '',
    modelName: 'SPC-X1',
    serialNo: 'SN-0001',
    interfaceVersion: '1.00',
    assignedAccountId: '',
  });
  const [accName, setAccName] = useState('운영자');
  const [accEmail, setAccEmail] = useState('operator@spc.local');
  const [accPassword, setAccPassword] = useState('demo1234');
  const [accRole, setAccRole] = useState('operator');
  const [message, setMessage] = useState('');

  const loggedIn = useMemo(() => Boolean(token), [token]);

  async function login() {
    setMessage('로그인 중...');
    try {
      const data = await callApi('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.data.token);
      setMessage('로그인 성공');
      await Promise.all([
        loadAccounts(data.data.token),
        loadSites(),
        loadDevices(),
      ]);
    } catch (e) {
      setMessage(`로그인 실패: ${e.message}`);
    }
  }

  async function loadDevices() {
    try {
      const data = await callApi('/api/devices');
      setDevices(data.data || []);
      setMessage('장비 목록 조회 완료');
    } catch (e) {
      setMessage(`장비 목록 조회 실패: ${e.message}`);
    }
  }

  async function loadAccounts(tokenArg = token) {
    try {
      const data = await callApi('/api/accounts', {}, tokenArg);
      setAccounts(data.data || []);
      setMessage('계정 목록 조회 완료');
    } catch (e) {
      setMessage(`계정 목록 조회 실패: ${e.message}`);
    }
  }

  async function loadSites() {
    try {
      const data = await callApi('/api/sites');
      setSites(data.data || []);
    } catch (e) {
      setMessage(`사이트 목록 조회 실패: ${e.message}`);
    }
  }

  function updateDeviceForm(key, value) {
    setDeviceForm((prev) => ({ ...prev, [key]: value }));
  }

  async function createDevice() {
    try {
      const payload = {
        ...deviceForm,
        assignedAccountId: deviceForm.assignedAccountId
          ? Number(deviceForm.assignedAccountId)
          : null,
        latitude: deviceForm.latitude ? Number(deviceForm.latitude) : null,
        longitude: deviceForm.longitude ? Number(deviceForm.longitude) : null,
      };
      await callApi(
        '/api/devices',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
        token,
      );
      setMessage('장비 등록 완료');
      await loadDevices();
    } catch (e) {
      setMessage(`장비 등록 실패: ${e.message}`);
    }
  }

  async function createAccount() {
    try {
      await callApi(
        '/api/accounts',
        {
          method: 'POST',
          body: JSON.stringify({
            email: accEmail,
            password: accPassword,
            name: accName,
            role: accRole,
          }),
        },
        token,
      );
      setMessage('계정 등록 완료');
      await loadAccounts();
    } catch (e) {
      setMessage(`계정 등록 실패: ${e.message}`);
    }
  }

  return (
    <div className="page">
      <h1>SPC Admin</h1>
      <p className="message">
        {message || '로그인 후 장비/계정을 간단 등록할 수 있습니다.'}
      </p>

      <section className="card">
        <h2>로그인</h2>
        <div className="row">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="password"
          />
          <button onClick={login}>로그인</button>
        </div>
      </section>

      <section className="card">
        <h2>장비 등록 (상세)</h2>
        <div className="grid-2">
          <input
            value={deviceForm.deviceId}
            onChange={(e) => updateDeviceForm('deviceId', e.target.value)}
            placeholder="deviceId (예: 07B0001)"
          />
          <input
            value={deviceForm.name}
            onChange={(e) => updateDeviceForm('name', e.target.value)}
            placeholder="장비명"
          />
          <select
            value={deviceForm.siteKey}
            onChange={(e) => updateDeviceForm('siteKey', e.target.value)}
          >
            {sites.map((s) => (
              <option key={s.site_key} value={s.site_key}>
                {s.site_key} | {s.name}
              </option>
            ))}
          </select>
          <input
            value={deviceForm.location}
            onChange={(e) => updateDeviceForm('location', e.target.value)}
            placeholder="설치 위치"
          />
          <input
            value={deviceForm.type}
            onChange={(e) => updateDeviceForm('type', e.target.value)}
            placeholder="type (예: B)"
          />
          <input
            value={deviceForm.deviceKey}
            onChange={(e) => updateDeviceForm('deviceKey', e.target.value)}
            placeholder="deviceKey (예: 0001)"
          />
          <input
            value={deviceForm.latitude}
            onChange={(e) => updateDeviceForm('latitude', e.target.value)}
            placeholder="위도"
          />
          <input
            value={deviceForm.longitude}
            onChange={(e) => updateDeviceForm('longitude', e.target.value)}
            placeholder="경도"
          />
          <input
            value={deviceForm.modelName}
            onChange={(e) => updateDeviceForm('modelName', e.target.value)}
            placeholder="모델명"
          />
          <input
            value={deviceForm.serialNo}
            onChange={(e) => updateDeviceForm('serialNo', e.target.value)}
            placeholder="시리얼번호"
          />
          <input
            value={deviceForm.interfaceVersion}
            onChange={(e) =>
              updateDeviceForm('interfaceVersion', e.target.value)
            }
            placeholder="인터페이스 버전"
          />
          <input
            value={deviceForm.installDate}
            onChange={(e) => updateDeviceForm('installDate', e.target.value)}
            type="date"
            placeholder="설치일"
          />
          <select
            value={deviceForm.statusUse}
            onChange={(e) => updateDeviceForm('statusUse', e.target.value)}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select
            value={deviceForm.assignedAccountId}
            onChange={(e) =>
              updateDeviceForm('assignedAccountId', e.target.value)
            }
          >
            <option value="">미할당</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.email})
              </option>
            ))}
          </select>
          <input
            className="full"
            value={deviceForm.description}
            onChange={(e) => updateDeviceForm('description', e.target.value)}
            placeholder="설명"
          />
        </div>
        <div className="row top-gap">
          <button onClick={createDevice} disabled={!loggedIn}>
            등록
          </button>
          <button onClick={loadDevices}>조회</button>
        </div>
        <table className="top-gap">
          <thead>
            <tr>
              <th>device_id</th>
              <th>name</th>
              <th>site</th>
              <th>model</th>
              <th>status</th>
              <th>assigned_account_id</th>
              <th>online</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((d) => (
              <tr key={d.device_id}>
                <td>{d.device_id}</td>
                <td>{d.name || '-'}</td>
                <td>{d.site_key || '-'}</td>
                <td>{d.model_name || '-'}</td>
                <td>{d.status_use || '-'}</td>
                <td>{d.assigned_account_id ?? '-'}</td>
                <td>{d.connected ? 'online' : 'offline'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>계정 등록</h2>
        <div className="grid-2">
          <input
            value={accName}
            onChange={(e) => setAccName(e.target.value)}
            placeholder="이름"
          />
          <input
            value={accEmail}
            onChange={(e) => setAccEmail(e.target.value)}
            placeholder="이메일"
          />
          <input
            value={accPassword}
            onChange={(e) => setAccPassword(e.target.value)}
            type="password"
            placeholder="비밀번호"
          />
          <select value={accRole} onChange={(e) => setAccRole(e.target.value)}>
            <option value="admin">admin</option>
            <option value="operator">operator</option>
            <option value="viewer">viewer</option>
          </select>
        </div>
        <div className="row top-gap">
          <button onClick={createAccount} disabled={!loggedIn}>
            등록
          </button>
          <button onClick={loadAccounts} disabled={!loggedIn}>
            조회
          </button>
        </div>
        <table className="top-gap">
          <thead>
            <tr>
              <th>ID</th>
              <th>이름</th>
              <th>이메일</th>
              <th>권한</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.name}</td>
                <td>{a.email}</td>
                <td>{a.role}</td>
                <td>{a.status || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
