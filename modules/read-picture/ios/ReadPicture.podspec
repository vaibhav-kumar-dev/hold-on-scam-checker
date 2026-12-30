Pod::Spec.new do |s|
  s.name           = 'ReadPicture'
  s.version        = '1.0.0'
  s.summary        = 'Reads the words in a picture on the phone itself'
  s.description    = 'Reads the words in a picture with Apple Vision. Nothing is sent anywhere.'
  s.author         = 'Hold On'
  s.homepage       = 'https://github.com/vaibhav-kumar-dev/hold-on-scam-checker'
  s.license        = { :type => 'MIT' }
  s.platforms      = { :ios => '15.1' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
