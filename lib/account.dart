import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'ui.dart' show PrivacyNotice;

final apiBase =
    const String.fromEnvironment('API_BASE_URL', defaultValue: '').isEmpty
    ? (Platform.isIOS
          ? 'http://127.0.0.1:8080/api'
          : 'http://10.0.2.2:8080/api')
    : const String.fromEnvironment('API_BASE_URL');

Future<Map<String, dynamic>> request(
  HttpClient client,
  String path, {
  Map<String, String>? body,
  String? token,
}) async {
  Future<Map<String, dynamic>> send() async {
    final req = await client.openUrl(
      body == null ? 'GET' : 'POST',
      Uri.parse('$apiBase$path'),
    );
    req.followRedirects = false;
    if (token != null) {
      req.headers.set(HttpHeaders.authorizationHeader, 'Bearer $token');
    }
    if (body != null) {
      req.headers.contentType = ContentType.json;
      req.add(utf8.encode(jsonEncode(body)));
    }
    final response = await req.close();
    final value = jsonDecode(await response.transform(utf8.decoder).join());
    if (response.statusCode != 200 || value['data'] is! Map<String, dynamic>) {
      throw FormatException(value['error']?['message'] ?? '요청을 처리하지 못했어요.');
    }
    return value['data'] as Map<String, dynamic>;
  }

  return send().timeout(const Duration(seconds: 10));
}

class Account extends StatefulWidget {
  const Account({super.key});
  @override
  State<Account> createState() => _AccountState();
}

class _AccountState extends State<Account> {
  final email = TextEditingController(),
      password = TextEditingController(),
      nickname = TextEditingController();
  bool signup = false, busy = false;
  String? error;
  HttpClient? activeClient;
  Map<String, dynamic>? profile;

  @override
  void dispose() {
    activeClient?.close(force: true);
    email.dispose();
    password.dispose();
    nickname.dispose();
    super.dispose();
  }

  Future<void> submit() async {
    final credentials = {'email': email.text.trim(), 'password': password.text};
    if (!email.text.contains('@') ||
        password.text.length < 8 ||
        (signup && nickname.text.trim().isEmpty)) {
      setState(() => error = '이메일과 8자 이상 비밀번호를 입력하고 가입 시 닉네임도 적어 주세요.');
      return;
    }
    setState(() {
      busy = true;
      error = null;
    });
    final client = HttpClient()..connectionTimeout = const Duration(seconds: 5);
    activeClient = client;
    try {
      if (signup) {
        await request(
          client,
          '/auth/signup',
          body: {...credentials, 'nickname': nickname.text.trim()},
        );
        if (!mounted) return;
        setState(() => signup = false);
      }
      final login = await request(client, '/auth/login', body: credentials);
      if (!mounted) return;
      final token = login['accessToken'] as String;
      final user = await request(client, '/me', token: token);
      if (mounted) {
        setState(() {
          profile = user;
          password.clear();
        });
      }
    } on FormatException catch (e) {
      if (mounted) {
        setState(
          () => error = e.source == null ? e.message : '서버 응답 형식을 확인해 주세요.',
        );
      }
    } catch (_) {
      if (mounted) setState(() => error = '서버에 연결할 수 없어요. 백엔드 실행 상태를 확인해 주세요.');
    } finally {
      client.close(force: true);
      activeClient = null;
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.all(20),
    children: [
      if (profile != null) ...[
        Text(
          "${profile!['nickname']}님",
          style: Theme.of(context).textTheme.headlineSmall,
        ),
        Text(profile!['email'] as String),
        const SizedBox(height: 16),
        const PrivacyNotice(),
        const SizedBox(height: 24),
        OutlinedButton(
          onPressed: () => setState(() {
            profile = null;
            email.clear();
            nickname.clear();
          }),
          child: const Text('로그아웃'),
        ),
      ] else ...[
        const Text('계정 기능은 서버에 연결해야 사용할 수 있어요.'),
        const SizedBox(height: 20),
        TextField(
          controller: email,
          enabled: !busy,
          keyboardType: TextInputType.emailAddress,
          decoration: const InputDecoration(labelText: '이메일'),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: password,
          enabled: !busy,
          obscureText: true,
          decoration: const InputDecoration(labelText: '비밀번호 (8자 이상)'),
        ),
        if (signup) ...[
          const SizedBox(height: 12),
          TextField(
            controller: nickname,
            enabled: !busy,
            maxLength: 60,
            decoration: const InputDecoration(labelText: '닉네임'),
          ),
        ],
        const SizedBox(height: 16),
        const PrivacyNotice(),
        if (error != null)
          Text(
            error!,
            style: TextStyle(color: Theme.of(context).colorScheme.error),
          ),
        const SizedBox(height: 16),
        FilledButton(
          onPressed: busy ? null : submit,
          child: Text(
            busy
                ? '처리 중…'
                : signup
                ? '회원가입'
                : '로그인',
          ),
        ),
        TextButton(
          onPressed: busy
              ? null
              : () => setState(() {
                  signup = !signup;
                  error = null;
                }),
          child: Text(signup ? '로그인으로 돌아가기' : '회원가입'),
        ),
      ],
    ],
  );
}
