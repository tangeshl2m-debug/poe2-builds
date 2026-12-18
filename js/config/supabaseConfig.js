(function (global) {
  'use strict';

  global.POE2 = global.POE2 || {};

  /**
   * Конфигурация облачного бэкенда Supabase (Auth по email + Postgres).
   *
   * Как подключить свой проект Supabase:
   * 1. Создайте проект на https://supabase.com
   * 2. В SQL Editor выполните скрипт из файла supabase/schema.sql
   * 3. В Project Settings -> API скопируйте Project URL и anon public key
   * 4. Вставьте их ниже ИЛИ укажите прямо в приложении через кнопку «Настроить Supabase».
   *
   * Если url или anonKey пусты, приложение автоматически работает
   * в автономном локальном режиме (localStorage браузера).
   */
  global.POE2.SUPABASE_CONFIG = {
    url: 'https://geipozwladtypiylaydp.supabase.co',
    anonKey: 'sb_publishable_A5EtKhFEPQT6Pbh0-FCNdA_YNkDZ4Yk'
  };
})(window);
